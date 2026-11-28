const campaignForm = document.querySelector("#campaign-form");
const statusMessage = document.querySelector("#status-message");
const generateButton = document.querySelector("#generate-button");
const imagePreview = document.querySelector("#image-preview");
const downloadButton = document.querySelector("#download-image");
const offerDetailsButton = document.querySelector("#offer-details");
const offerMessage = document.querySelector("#offer-message");

let generatedImageUrl = "";

campaignForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(campaignForm);
  const payload = {
    audience: formData.get("audience"),
    tone: formData.get("tone"),
  };

  generateButton.disabled = true;
  statusMessage.textContent = "Preparando os resultados...";

  try {
    const [textResponse, imageResponse] = await Promise.all([
      fetch("/api/generate-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
      fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    ]);

    await updateTexts(textResponse);
    await updateImage(imageResponse);
  } catch (error) {
    statusMessage.textContent = "Não foi possível gerar a campanha. Consulte o terminal do Wrangler.";
  } finally {
    generateButton.disabled = false;
  }
});

async function updateTexts(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Não foi possível gerar os textos.");
  }

  if (data.title) {
    document.querySelector("#text-title").textContent = data.title;
  }

  if (data.body) {
    document.querySelector("#text-body").textContent = data.body;
  }

  statusMessage.textContent = "Textos atualizados.";
}

async function updateImage(response) {
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Não foi possível gerar a imagem.");
  }

  const contentType = response.headers.get("Content-Type") || "";

  if (!contentType.startsWith("image/")) {
    throw new Error("A resposta da imagem não está em um formato de imagem.");
  }

  const blob = await response.blob();

  if (generatedImageUrl) {
    URL.revokeObjectURL(generatedImageUrl);
  }

  generatedImageUrl = URL.createObjectURL(blob);
  imagePreview.replaceChildren();

  const image = document.createElement("img");
  image.src = generatedImageUrl;
  image.alt = "Imagem fictícia gerada para o Café Ipê";
  imagePreview.append(image);

  downloadButton.disabled = false;
  statusMessage.textContent = "Campanha gerada.";
}

document.querySelectorAll("[data-copy-target]").forEach((button) => {
  button.addEventListener("click", async () => {
    const target = document.querySelector(`#${button.dataset.copyTarget}`);

    try {
      await navigator.clipboard.writeText(target.textContent);
      statusMessage.textContent = "Texto copiado.";
    } catch (error) {
      statusMessage.textContent = "Não foi possível copiar. Selecione o texto manualmente.";
    }
  });
});

downloadButton.addEventListener("click", () => {
  if (!generatedImageUrl) {
    return;
  }

  const link = document.createElement("a");
  link.href = generatedImageUrl;
  link.download = "cafe-ipe-campanha";
  link.click();
});

offerDetailsButton.addEventListener("click", () => {
  offerMessage.textContent =
    "Este é um botão demonstrativo. Nenhuma página externa, contato ou serviço de mensagens será aberto.";
});
