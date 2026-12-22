// A second visualiser for the few patterns whose name covers two different moves. Keyed "topicId:patternNumber".
import * as S from "../sim";
import { nums, type Viz } from "./types";

export type Variant = Viz & { name: string };

/** `main`: what the pattern's own visualiser is called when it has company. */
export const EXTRAS: Record<string, { main: string; more: Variant[] }> = {
  "array:3": { main: "Window that grows and shrinks", more: [{ name: "Window of fixed size", make: (i) => S.fixedWindow(nums(i, [2, 1, 5, 1, 3, 2, 7])), input: "2, 1, 5, 1, 3, 2, 7", label: "numbers (k = 3)" }] },
  "array:7": { main: "Search a sorted array", more: [{ name: "Search for the answer", make: () => S.answerSearch() }] },
  "array:8": { main: "Quickselect", more: [{ name: "Merge sort", make: (i) => S.mergeSort(nums(i, [5, 2, 4, 6, 1, 3, 2, 6], 10)), input: "5, 2, 4, 6, 1, 3, 2, 6", label: "numbers" }] },
  "linkedlist:1": { main: "Find the middle", more: [{ name: "Find a cycle", make: () => S.cycleList() }] },
  "binary-tree:1": {
    main: "Inorder", more: [
      { name: "Preorder", make: () => S.treeTraversal("pre") },
      { name: "Postorder", make: () => S.treeTraversal("post") },
      { name: "Level order", make: () => S.treeTraversal("level") },
    ],
  },
};
