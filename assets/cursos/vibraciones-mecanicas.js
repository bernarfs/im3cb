(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const gain = (r, z) => 1 / Math.hypot(1 - r * r, 2 * z * r);
  const x = r => 55 + 460 * r / 3;
  const y = a => 218 - 188 * a / 15;
  function draw() {
    const r = Number($("ratio").value), z = Number($("damping").value);
    const a = gain(r, z);
    $("ratio-val").textContent = r.toFixed(2);
    $("damping-val").textContent = z.toFixed(2);
    $("amplification").textContent = a.toFixed(2);
    $("curve").setAttribute("d", Array.from({length: 301}, (_, i) => {
      const q = i / 100;
      return `${i ? "L" : "M"}${x(q).toFixed(2)},${y(gain(q, z)).toFixed(2)}`;
    }).join(" "));
    $("marker").setAttribute("cx", x(r));
    $("marker").setAttribute("cy", y(a));
  }
  ["ratio", "damping"].forEach(id => $(id).addEventListener("input", draw));
  draw();

  const key = [
    ["b", "Cada coordenada independiente aporta un grado de libertad."],
    ["a", "El periodo es el inverso de la frecuencia: 1/20 = 0.05 s."],
    ["b", "Con rigidez constante, la frecuencia natural disminuye cuando aumenta la masa."],
    ["a", "En el modelo con bajo amortiguamiento, la respuesta forzada se amplifica cerca de la frecuencia natural."],
    ["b", "La forma modal describe la proporción y el sentido del movimiento de las coordenadas en ese modo."]
  ];
  const quiz = $("quiz");
  quiz.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(quiz);
    const feedback = $("feedback");
    feedback.replaceChildren();
    let score = 0;
    key.forEach(([answer, explanation], i) => {
      const correct = data.get("q" + (i + 1)) === answer;
      score += Number(correct);
      const li = document.createElement("li");
      li.textContent = (correct ? "Correcto. " : "Revisa. ") + explanation;
      feedback.appendChild(li);
    });
    $("resultado").textContent = `${score} de ${key.length} respuestas correctas.`;
  });
  quiz.addEventListener("reset", () => {
    $("feedback").replaceChildren();
    $("resultado").textContent = "";
  });
})();
