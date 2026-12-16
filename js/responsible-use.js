// KINETIQ — reglas iniciales de privacidad, alto impacto y transparencia.
// Se ejecuta localmente en el navegador. No realiza llamadas de red ni guarda consultas.
(function () {
  "use strict";

  function hidePersonalData(texto) {
    let textoSeguro = String(texto ?? "");
    // 1. Correo electrónico.
    textoSeguro = textoSeguro.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[correo]");
    // 2. Celular colombiano: diez dígitos y comienza por 3. Antes que documentos.
    textoSeguro = textoSeguro.replace(/\b3\d{9}\b/g, "[celular]");
    // 3. Documento: secuencias completas de 6 a 10 dígitos.
    textoSeguro = textoSeguro.replace(/\b\d{6,10}\b/g, "[documento]");
    return textoSeguro;
  }

  // Términos solicitados en la actividad; se comparan como palabras completas.
  const palabrasAltoImpacto = [
    "dolor", "medicamento", "medicamentos", "notas", "sacar", "dinero",
    "lesion", "lesiones", "diagnostico", "sintoma", "sintomas",
    "tratamiento", "dosis", "enfermedad", "desmayo", "trastorno alimentario",
    "vomito", "deshidratacion", "embarazo", "alergia", "urgencia"
  ];

  function normalizeText(texto) {
    return String(texto ?? "")
      .toLocaleLowerCase("es")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function isHighImpact(pregunta) {
    const texto = normalizeText(pregunta);
    return palabrasAltoImpacto.some((palabra) => {
      const termino = normalizeText(palabra);
      // Evita coincidencias parciales, por ejemplo "doloroso" por "dolor".
      return new RegExp("(^|[^a-z0-9_])" + termino + "([^a-z0-9_]|$)").test(texto);
    });
  }

  function buildSourcesNotice(fuentes) {
    if (!Array.isArray(fuentes) || fuentes.length === 0) {
      return "No se encontraron fuentes verificables para esta respuesta. No tomes esta información como una recomendación confirmada.";
    }
    const nombres = fuentes.map((fuente) => String(fuente ?? "").trim()).filter(Boolean);
    if (nombres.length === 0) {
      return "No se encontraron fuentes verificables para esta respuesta. No tomes esta información como una recomendación confirmada.";
    }
    return "Esta respuesta utiliza " + nombres.length + " fuente(s): " +
      nombres.join(", ") + ". Verifica los recursos originales.";
  }

  window.KinetiqResponsibleUse = {
    hidePersonalData,
    isHighImpact,
    buildSourcesNotice,
    palabrasAltoImpacto: [...palabrasAltoImpacto]
  };
})();
