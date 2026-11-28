export async function onRequestPost(context) {
  const model = context.env.TEXT_MODEL;

  if (!model) {
    return Response.json(
      { error: "TEXT_MODEL não está configurado no ambiente." },
      { status: 503 },
    );
  }

  if (!context.env.AI) {
    return Response.json(
      { error: "Binding AI não está disponível." },
      { status: 503 },
    );
  }

  let body;

  try {
    body = await context.request.json();
  } catch (error) {
    return Response.json({ error: "Corpo JSON inválido." }, { status: 400 });
  }

  const audience = typeof body.audience === "string" ? body.audience.trim().slice(0, 200) : "";
  const tone = typeof body.tone === "string" ? body.tone.trim().slice(0, 30) : "acolhedor";

  if (!audience) {
    return Response.json({ error: "Informe o público-alvo." }, { status: 400 });
  }

  // O formato deste modelo deve seguir a documentação oficial atual antes da implementação.
  return Response.json(
    {
      error:
        "Endpoint preparado. Confira o formato oficial do modelo de texto e configure TEXT_MODEL antes de ativar a chamada a context.env.AI.",
    },
    { status: 501 },
  );
}
