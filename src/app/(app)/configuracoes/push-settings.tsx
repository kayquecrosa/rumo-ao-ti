"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { removeDevice, saveDevice, sendTest } from "./actions";

type State = "loading" | "unsupported" | "install" | "off" | "on" | "blocked";

function isIphone() {
  // iPadOS says it is a Mac, but a Mac has no touch screen.
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

async function readState(): Promise<State> {
  const isInstalled = window.matchMedia("(display-mode: standalone)").matches;
  // On the iPhone, push only works for a site added to the home screen.
  if (isIphone() && !isInstalled) return "install";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager.getSubscription()) ? "on" : "off";
}

export function PushSettings({ publicKey }: { publicKey: string | null }) {
  const [state, setState] = useState<State>("loading");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    readState().then(setState, () => setState("unsupported"));
  }, []);

  function run(task: () => Promise<string>) {
    setMessage("");
    startTransition(async () => {
      try {
        setMessage(await task());
      } catch {
        setMessage("Não funcionou. Confira a conexão e tente de novo.");
      }
    });
  }

  async function enable() {
    // The browser only shows the question after a tap, never by itself.
    if ((await Notification.requestPermission()) !== "granted") {
      setState(Notification.permission === "denied" ? "blocked" : "off");
      return "Sem a permissão, não consigo avisar.";
    }
    await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: publicKey!,
    });
    const { endpoint, keys } = subscription.toJSON();
    const saved = await saveDevice({ endpoint: endpoint ?? "", p256dh: keys?.p256dh ?? "", auth: keys?.auth ?? "" });
    if (!saved) {
      await subscription.unsubscribe();
      return "Não consegui salvar este aparelho. Tente de novo.";
    }
    setState("on");
    return "Lembretes ligados neste aparelho.";
  }

  async function disable() {
    const registration = await navigator.serviceWorker.getRegistration("/");
    const subscription = await registration?.pushManager.getSubscription();
    if (subscription) {
      await removeDevice(subscription.endpoint);
      await subscription.unsubscribe();
    }
    setState("off");
    return "Lembretes desligados neste aparelho.";
  }

  if (!publicKey) return <p className="text-sm text-muted">Os lembretes ainda não foram configurados no servidor.</p>;

  return (
    <>
      {state === "loading" && <p className="text-sm text-muted">Verificando este aparelho</p>}
      {state === "unsupported" && <p className="text-sm">Este navegador não recebe notificações.</p>}
      {state === "blocked" && (
        <p className="text-sm">As notificações estão bloqueadas. Libere nos ajustes do aparelho, em Notificações, e volte aqui.</p>
      )}
      {state === "install" && (
        <div className="text-sm">
          <p className="font-semibold">No iPhone, primeiro instale o app:</p>
          <ol className="mt-2 flex list-decimal flex-col gap-1 pl-5">
            <li>Abra este site no Safari.</li>
            <li>Toque em Compartilhar (o quadrado com a seta).</li>
            <li>Toque em Adicionar à Tela de Início.</li>
            <li>Abra o app pelo ícone e volte nesta tela.</li>
          </ol>
        </div>
      )}
      {state === "off" && (
        <Button loading={isPending} onClick={() => run(enable)}>
          Ligar lembretes
        </Button>
      )}
      {state === "on" && (
        <div className="flex flex-wrap gap-3">
          <Button
            loading={isPending}
            onClick={() => run(async () => ((await sendTest()) ? "Enviado. Deve chegar em segundos." : "O envio falhou. Desligue e ligue de novo."))}
          >
            Enviar um teste
          </Button>
          <Button variant="secondary" disabled={isPending} onClick={() => run(disable)}>
            Desligar
          </Button>
        </div>
      )}
      <p role="status" className="mt-2 text-sm font-semibold empty:hidden">
        {message}
      </p>
    </>
  );
}
