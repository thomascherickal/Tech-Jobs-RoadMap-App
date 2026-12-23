function generatePdf(context) {
  if (!window.jspdf?.jsPDF) {
    alert("PDF library is still loading. Please try again in a moment.");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const options = {
    left: 14,
    right: 196,
    top: 18,
    pageBottom: 272,
    contentWidth: 182,
  };

  drawPdfHeader(doc, context, options);
  let y = drawPdfMeta(doc, context, 78, options);

  context.roadmap.months.forEach((month) => {
    y = drawPdfMonth(doc, month, y, options);
  });

  const filename = `${normalize(context.input.targetRole).replaceAll(" ", "-")}-roadmap.pdf`;
  doc.save(filename);
}
