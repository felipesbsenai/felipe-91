const MAX_REQUEST_SIZE = 4_000;
const MAX_PROMPT_LENGTH = 2_048;

function jsonError(message, status) {
  return Response.json({ error: message }, { status });
}

export async function onRequestPost(context) {
  const model = context.env.IMAGE_MODEL;

  if (!model) {
    return jsonError("O modelo de imagem não está configurado.", 503);
  }

  if (!context.env.AI) {
    return jsonError("O serviço de geração de imagem não está disponível.", 503);
  }

  const contentType = context.request.headers.get("content-type") || "";

  if (contentType.split(";")[0].trim().toLowerCase() !== "application/json") {
    return jsonError("Envie os dados no formato JSON.", 415);
  }

  const rawBody = await context.request.text();

  if (rawBody.length > MAX_REQUEST_SIZE) {
    return jsonError("Os dados enviados são muito grandes.", 413);
  }

  let body;

  try {
    body = JSON.parse(rawBody);
  } catch {
    return jsonError("O corpo da requisição não contém JSON válido.", 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonError("Envie um objeto JSON com a descrição visual.", 400);
  }

  if (typeof body.prompt !== "string" || !body.prompt.trim()) {
    return jsonError("Informe a descrição visual da imagem.", 400);
  }

  const prompt = body.prompt.trim();

  if (prompt.length > MAX_PROMPT_LENGTH) {
    return jsonError(
      `A descrição visual deve ter no máximo ${MAX_PROMPT_LENGTH} caracteres.`,
      400,
    );
  }

  let modelResult;

  try {
    modelResult = await context.env.AI.run(model, { prompt });
  } catch {
    return jsonError(
      "Não foi possível gerar a imagem. Tente novamente mais tarde; a cota do serviço pode ter sido atingida.",
      502,
    );
  }

  if (typeof modelResult?.image !== "string" || !modelResult.image) {
    return jsonError(
      "Não foi possível gerar a imagem. Tente novamente mais tarde; a cota do serviço pode ter sido atingida.",
      502,
    );
  }

  try {
    const binaryString = atob(modelResult.image);
    const imageBytes = Uint8Array.from(binaryString, (character) => character.charCodeAt(0));

    return new Response(imageBytes, {
      headers: {
        "Content-Type": "image/jpeg",
      },
    });
  } catch {
    return jsonError(
      "Não foi possível processar a imagem gerada. Tente novamente mais tarde; a cota do serviço pode ter sido atingida.",
      502,
    );
  }
}
