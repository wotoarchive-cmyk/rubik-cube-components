export type Locale = "it" | "en";

export interface RubikStrings {
  title: string;
  positions: string;
  counter: string;
  play: string;
  pause: string;
  prev: string;
  next: string;
  slider: string;
  solved: string;
  graphLabel: string;
  cubeLabel: string;
  paragraphs: string[];
  credit: string;
}

export const strings: Record<Locale, RubikStrings> = {
  it: {
    title: "Il cubo di Rubik nella teoria dei grafi",
    positions: "posizioni",
    counter: "mosse dalla soluzione",
    play: "Avvia",
    pause: "Pausa",
    prev: "Mossa precedente",
    next: "Mossa successiva",
    slider: "Punto della sequenza",
    solved: "Risolto",
    graphLabel: "Grafo del cubo: nove cerchi e 54 nodi colorati",
    cubeLabel: "Cubo di Rubik animato",
    paragraphs: [
      "Si può disegnare il cubo su un piano: ogni strato diventa un cerchio. Ci sono tre direzioni con tre strati ciascuna, quindi nove cerchi. Due cerchi di direzioni diverse si incontrano in due punti, e i 54 incroci che ne risultano sono i 54 adesivi.",
      "Ruotando una faccia, dodici adesivi scorrono lungo un cerchio e altri otto girano attorno al centro della faccia.",
      "Ora immagina un grafo enorme: un vertice per ogni posizione del cubo e un arco per ognuna delle 18 rotazioni possibili. Nel 2010 Rokicki, Kociemba, Davidson e Dethridge hanno dimostrato che da qualunque vertice bastano al massimo 20 mosse per arrivare al cubo risolto (un mezzo giro conta come una mossa).",
      "L'animazione parte dal superflip: tutti i pezzi sono al loro posto, ma i 12 spigoli sono capovolti. Michael Reid ha dimostrato nel 1995 che servono proprio 20 mosse. Ripetendo la stessa sequenza si torna al punto di partenza.",
    ],
    credit: "Ispirato a un'animazione di thecosmosarcive.",
  },
  en: {
    title: "The Rubik's Cube as a graph",
    positions: "positions",
    counter: "moves from solved",
    play: "Play",
    pause: "Pause",
    prev: "Previous move",
    next: "Next move",
    slider: "Point in the sequence",
    solved: "Solved",
    graphLabel: "Cube graph: nine circles and 54 coloured nodes",
    cubeLabel: "Animated Rubik's Cube",
    paragraphs: [
      "You can draw the cube on a flat page by turning each layer into a circle. Three directions with three layers each make nine circles. Any two circles from different directions meet at two points, and those 54 meeting points stand for the 54 stickers.",
      "When a face turns, twelve stickers travel along one circle while eight more spin around the face's centre.",
      "Now picture a huge graph with one vertex per cube position and one edge for each of the 18 possible turns. In 2010 Rokicki, Kociemba, Davidson and Dethridge proved that every vertex is at most 20 moves away from the solved cube (a half turn counts as one move).",
      "The animation starts at the superflip, where every piece is home but all 12 edges are flipped. Michael Reid showed in 1995 that it really does take 20 moves. Run the same sequence again and you are back where you began.",
    ],
    credit: "Inspired by an animation by thecosmosarcive.",
  },
};
