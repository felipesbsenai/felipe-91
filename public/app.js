const briefingForm = document.querySelector("#briefing-form");
const exampleButton = document.querySelector("#example-button");
const generateTextButton = document.querySelector("#generate-text-button");
const generateImageButton = document.querySelector("#generate-image-button");
const downloadImageButton = document.querySelector("#download-image-button");
const resultsEmpty = document.querySelector("#results-empty");
const resultsList = document.querySelector("#results-list");
const imagePlaceholder = document.querySelector("#image-placeholder");
const generatedImage = document.querySelector("#generated-image");
const landingImage = document.querySelector("#landing-image");
const toast = document.querySelector("#toast");

const exampleBriefing = {
  businessName: "Café Ipê",
  product: "Bolo de laranja",
  description: "Feito no local e vendido em fatias.",
  price: "R$ 12 por fatia",
  validity: "Válido até domingo, enquanto houver disponibilidade.",
  audience: "Pessoas que moram ou trabalham nas proximidades.",
  tone: "Acolhedor e simples",
  restrictions: "Não afirmar que é sem glúten ou sem lactose.",
};

const resultElements = {
  concept: document.querySelector("#result-concept"),
  headline: document.querySelector("#result-headline"),
  caption: document.querySelector("#result-caption"),
  story: document.querySelector("#result-story"),
  landingText: document.querySelector("#result-landing"),
  visualPrompt: document.querySelector("#result-visual-prompt"),
};

let campaignResults = null;
let campaignBriefing = null;
let generatedImageUrl = "";
let toastTimeout;

function showMessage(message, isError = false) {
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.toggle("is-error", isError);
  toast.classList.add("is-visible");
  toastTimeout = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 5000);
}

function getBriefing() {
  const formData = new FormData(briefingForm);

  return {
    businessName: formData.get("businessName").trim(),
    product: formData.get("product").trim(),
    description: formData.get("description").trim(),
    price: formData.get("price").trim(),
    validity: formData.get("validity").trim(),
    audience: formData.get("audience").trim(),
    tone: formData.get("tone").trim(),
    restrictions: formData.get("restrictions").trim(),
  };
}

function updateLandingPreview() {
  const briefing = getBriefing();
  const currentBriefingMatchesResults =
    campaignBriefing && JSON.stringify(briefing) === JSON.stringify(campaignBriefing);

  document.querySelector("#landing-business").textContent =
    briefing.businessName || "Seu negócio";
  document.querySelector("#landing-product").textContent =
    briefing.product || "Seu produto ou serviço";
  document.querySelector("#landing-description").textContent = currentBriefingMatchesResults
    ? campaignResults.landingText
    : briefing.description || "A prévia será atualizada com as informações do seu briefing.";
  document.querySelector("#landing-price").textContent = briefing.price
    ? `Preço informado: ${briefing.price}`
    : "Preço a confirmar";
  document.querySelector("#landing-validity").textContent = briefing.validity
    ? `Condição informada: ${briefing.validity}`
    : "";
}

function setButtonBusy(button, busy, busyLabel) {
  const label = button.querySelector(".button-label");

  if (!button.dataset.defaultLabel) {
    button.dataset.defaultLabel = label.textContent;
  }

  button.disabled = busy;
  label.textContent = busy ? busyLabel : button.dataset.defaultLabel;
}

async function readJsonResponse(response) {
  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("O servidor respondeu em um formato inesperado. Tente novamente.");
  }

  if (!response.ok) {
    throw new Error(
      typeof data.error === "string" ? data.error : "Não foi possível concluir o pedido.",
    );
  }

  return data;
}

function isValidCampaign(data) {
  const requiredFields = ["concept", "headline", "caption", "story", "landingText", "visualPrompt"];

  return (
    data &&
    typeof data === "object" &&
    requiredFields.every((field) => typeof data[field] === "string" && data[field].trim())
  );
}

function clearGeneratedImage() {
  if (generatedImageUrl) {
    URL.revokeObjectURL(generatedImageUrl);
    generatedImageUrl = "";
  }

  generatedImage.removeAttribute("src");
  generatedImage.hidden = true;
  imagePlaceholder.hidden = false;
  downloadImageButton.disabled = true;
  landingImage.classList.remove("has-generated-image");
  landingImage.style.removeProperty("background-image");
}

function updateResults(data) {
  resultElements.concept.textContent = data.concept;
  resultElements.headline.textContent = data.headline;
  resultElements.caption.textContent = data.caption;
  resultElements.story.textContent = data.story;
  resultElements.landingText.textContent = data.landingText;
  resultElements.visualPrompt.textContent = data.visualPrompt;
  resultsEmpty.hidden = true;
  resultsList.hidden = false;
}

function showEmptyResults() {
  resultsList.hidden = true;
  resultsEmpty.hidden = false;
}

exampleButton.addEventListener("click", () => {
  for (const [field, value] of Object.entries(exampleBriefing)) {
    briefingForm.elements.namedItem(field).value = value;
  }

  campaignResults = null;
  campaignBriefing = null;
  generateImageButton.disabled = true;
  clearGeneratedImage();
  showEmptyResults();
  updateLandingPreview();
  showMessage("Exemplo fictício Café Ipê preenchido. Confira o briefing e crie os textos.");
});

briefingForm.addEventListener("input", () => {
  if (
    campaignBriefing &&
    JSON.stringify(getBriefing()) !== JSON.stringify(campaignBriefing)
  ) {
    campaignResults = null;
    campaignBriefing = null;
    generateImageButton.disabled = true;
    clearGeneratedImage();
    showEmptyResults();
  }

  updateLandingPreview();
});

briefingForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!briefingForm.reportValidity()) {
    return;
  }

  const briefing = getBriefing();
  campaignResults = null;
  campaignBriefing = null;
  generateImageButton.disabled = true;
  clearGeneratedImage();
  showEmptyResults();
  setButtonBusy(generateTextButton, true, "Criando textos...");
  showMessage("A IA está preparando seus rascunhos...");

  try {
    const response = await fetch("/api/generate-text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(briefing),
    });
    const data = await readJsonResponse(response);

    if (!isValidCampaign(data)) {
      throw new Error("A resposta dos textos veio incompleta. Tente gerar novamente.");
    }

    if (JSON.stringify(getBriefing()) !== JSON.stringify(briefing)) {
      throw new Error("O briefing mudou durante a geração. Crie os textos novamente.");
    }

    campaignResults = data;
    campaignBriefing = briefing;
    updateResults(data);
    updateLandingPreview();
    generateImageButton.disabled = false;
    showMessage("Rascunhos prontos. Revise os fatos antes de usar qualquer conteúdo.");
  } catch (error) {
    showMessage(
      error instanceof TypeError
        ? "Não foi possível conectar ao serviço de textos. Verifique sua conexão e tente novamente."
        : error instanceof Error
          ? error.message
          : "Não foi possível criar os textos. Verifique sua conexão e tente novamente.",
      true,
    );
  } finally {
    setButtonBusy(generateTextButton, false, "Criando textos...");
  }
});

generateImageButton.addEventListener("click", async () => {
  const briefing = getBriefing();
  const briefingMatchesResults =
    campaignBriefing && JSON.stringify(briefing) === JSON.stringify(campaignBriefing);

  if (!campaignResults?.visualPrompt || !briefingMatchesResults) {
    generateImageButton.disabled = true;
    showMessage("Crie os textos novamente para gerar uma imagem deste briefing.", true);
    return;
  }

  const requestedResults = campaignResults;
  const requestedBriefing = campaignBriefing;
  setButtonBusy(generateImageButton, true, "Gerando imagem...");
  showMessage("A IA está criando uma imagem para sua campanha...");

  try {
    const response = await fetch("/api/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: campaignResults.visualPrompt }),
    });

    if (!response.ok) {
      const errorData = await readJsonResponse(response);
      throw new Error(errorData.error);
    }

    const contentType = response.headers.get("Content-Type") || "";

    if (!contentType.toLowerCase().startsWith("image/")) {
      throw new Error("O servidor não retornou uma imagem válida. Tente novamente.");
    }

    const imageBlob = await response.blob();

    if (!imageBlob.size) {
      throw new Error("A imagem retornada está vazia. Tente novamente.");
    }

    if (
      campaignResults !== requestedResults ||
      campaignBriefing !== requestedBriefing ||
      JSON.stringify(getBriefing()) !== JSON.stringify(requestedBriefing)
    ) {
      throw new Error("O briefing mudou durante a geração. Crie os textos novamente.");
    }

    clearGeneratedImage();
    generatedImageUrl = URL.createObjectURL(imageBlob);
    generatedImage.src = generatedImageUrl;
    generatedImage.hidden = false;
    imagePlaceholder.hidden = true;
    downloadImageButton.disabled = false;
    landingImage.style.backgroundImage = `linear-gradient(rgba(39, 50, 43, 0.12), rgba(39, 50, 43, 0.12)), url("${generatedImageUrl}")`;
    landingImage.classList.add("has-generated-image");
    showMessage("Imagem pronta. Você pode baixar ou gerar outra.");
  } catch (error) {
    showMessage(
      error instanceof TypeError
        ? "Não foi possível conectar ao serviço de imagem. Verifique sua conexão e tente novamente."
        : error instanceof Error
          ? error.message
          : "Não foi possível gerar a imagem. Verifique sua conexão e tente novamente.",
      true,
    );
  } finally {
    setButtonBusy(generateImageButton, false, "Gerando imagem...");
    generateImageButton.disabled =
      !campaignResults?.visualPrompt ||
      JSON.stringify(getBriefing()) !== JSON.stringify(campaignBriefing);
  }
});

downloadImageButton.addEventListener("click", () => {
  if (!generatedImageUrl) {
    showMessage("Gere uma imagem antes de fazer o download.", true);
    return;
  }

  const link = document.createElement("a");
  link.href = generatedImageUrl;
  link.download = "vitrine-viva-ia-campanha.jpg";
  link.click();
});

document.querySelectorAll("[data-copy-target]").forEach((button) => {
  button.addEventListener("click", async () => {
    const result = document.getElementById(button.dataset.copyTarget);

    if (!result?.textContent.trim()) {
      showMessage("Ainda não há texto para copiar.", true);
      return;
    }

    try {
      await navigator.clipboard.writeText(result.textContent);
      showMessage("Texto copiado. Revise antes de usar.");
    } catch {
      showMessage("Não foi possível copiar automaticamente. Selecione e copie o texto manualmente.", true);
    }
  });
});

document.querySelector("#offer-details-button").addEventListener("click", () => {
  showMessage("Esta é somente uma prévia didática. Nenhum link ou contato será aberto.");
});

window.addEventListener("beforeunload", () => {
  if (generatedImageUrl) {
    URL.revokeObjectURL(generatedImageUrl);
  }
});

updateLandingPreview();
