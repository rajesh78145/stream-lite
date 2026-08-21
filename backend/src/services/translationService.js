import googletrans from "googletrans";

const translate = googletrans.default;

export const translateText = async ({ text, targetLanguage }) => {
  const trimmedText = text?.trim();

  if (!trimmedText) {
    throw new Error("Text to translate is required.");
  }

  if (!targetLanguage) {
    throw new Error("Target language is required.");
  }

  if (trimmedText.length > 1000) {
    throw new Error("Text cannot exceed 1000 characters.");
  }

  try {
    const result = await translate(trimmedText, {
      from: "auto",
      to: targetLanguage,
    });

    return {
      translatedText: result.text,
      sourceLanguage: result.src,
    };
  } catch (error) {
    console.error("Google translation error:", error);

    throw new Error("Translation service unavailable.");
  }
};
