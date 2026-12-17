# AlgoQuest — Phase 2: Algorithm Correctness Report

## Summary of Reference Comparison

1. **Two-Pointer (`ArrayVisualizer.tsx`):**
   - `DEFAULT_ARRAY = [12, 28, 35, 42, 58, 70, 85, 99]`, target `100`.
   - Step trace: `(0,7)=111>100 -> R=6`, `(0,6)=97<100 -> L=1`, `(1,6)=113>100 -> R=5`, `(1,5)=98<100 -> L=2`, `(2,5)=105>100 -> R=4`, `(2,4)=93<100 -> L=3`, `(3,4)=42+58=100 -> Match`.
   - **Verdict:** Trace math is 100% accurate for the default dataset. Edge cases (empty, single-element, duplicates, negative, unsorted) are not supported because the visualizer does not compute steps dynamically.
2. **Bubble Sort (`SortingVisualizer.tsx`):**
   - Initial array `[80, 25, 45, 12, 90, 60, 30, 50]` has 8 elements.
   - `SortingVisualizer` supplies only 6 static steps (`[0,1]` through `[6,7]`) and does **not** actually mutate or sort the array state in `ArrayVisualizer` (`activeArray` remains `[80, 25, 45, 12, 90, 60, 30, 50]` at the end).
   - **Verdict:** **P1 Defect** — teaches incomplete/non-mutating sorting behavior.
3. **Stack LIFO (`StackQueueVisualizer.tsx`):**
   - `pushItem` prepends at index `0` (`[val, ...stack]`) and `popItem` removes `stack[0]` (`stack.slice(1)`), preserving LIFO order and enforcing max capacity `6` and empty guard `length === 0`.
   - **Verdict:** Stack LIFO is correct; Queue FIFO is missing.
4. **Linked List (`LinkedListVisualizer.tsx`):**
   - Pointer `currentNode` advances `0 -> 1 -> 2 -> 3`, displaying `next: 'NULL'` at tail node `40`.
5. **Tree Pre-Order (`TreeVisualizer.tsx`):**
   - Root `1`, Left `2` (children `4, 5`), Right `3` (child `6`). Pre-order `1 -> 2 -> 4 -> 5 -> 3 -> 6` is correct.
6. **Graph BFS (`GraphVisualizer.tsx`):**
   - No graph edges or adjacency structure exist; `stepBfs()` simply reveals `nodes[v.length]` (`A -> B -> C -> D`).
