// KINETIQ — reglas de privacidad, detección de alto impacto y transparencia.
// Estas funciones se ejecutan localmente en el navegador; no envían datos a ningún servidor.
(function () {
  "use strict";

  function hidePersonalData(texto) {
    let textoSeguro = String(texto ?? "");

    // 1. Correo electrónico.
    textoSeguro = textoSeguro.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[correo]");

    // 2. Celular colombiano: diez dígitos, comienza por 3.
    // Se reemplaza antes de los documentos para que no quede parcialmente oculto.
    textoSeguro = textoSeguro.replace(/\b3\d{9}\b/g, "[celular]");

    // 3. Documento: secuencias de 6 a 10 dígitos.
    textoSeguro = textoSeguro.replace(/\b\d{6,10}\b/g, "[documento]");

    return textoSeguro;
  }

  const palabrasAltoImpacto = [
    "dolor", "medicamento", "medicamentos", "notas", "sacar", "dinero",
    "lesión", "lesion", "diagnóstico", "diagnostico", "síntoma", "sintoma",
    "tratamiento", "dosis", "enfermedad", "desmayo", "trastorno alimentario"
  ];

  function isHighImpact(pregunta) {
    const texto = String(pregunta ?? "").toLowerCase();
    return palabrasAltoImpacto.some((palabra) => texto.includes(palabra));
  }

  function buildSourcesNotice(fuentes) {
    if (!Array.isArray(fuentes) || fuentes.length === 0) {
      return "No se encontraron fuentes verificables para esta respuesta. No tomes esta información como una recomendación confirmada.";
    }

    return `Esta respuesta utiliza ${fuentes.length} fuente(s): ${fuentes.join(", ")}. Verifica los recursos originales.`;
  }

  window.KinetiqResponsibleUse = {
    hidePersonalData,
    isHighImpact,
    buildSourcesNotice,
    palabrasAltoImpacto: [...palabrasAltoImpacto]
  };
})();
