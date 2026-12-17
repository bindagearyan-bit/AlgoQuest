# AlgoQuest — Phase 2: Educational Accuracy Report

**Role:** EdTech Testing Specialist

## Educational Findings
1. **Misleading Static Sorting (`SortingVisualizer.tsx`):** Showing a Bubble Sort pass where numbers in the boxes never actually swap positions on screen can confuse first-year students about how in-place swapping works.
2. **Missing Queue Visualization (`StackQueueVisualizer.tsx`):** Students in Unit 3 (Queues) see only a Stack tower (`LIFO STACK DUNGEON TOWER`) when `StackQueueVisualizer` is rendered.
3. **Missing Graph Edges (`GraphVisualizer.tsx`):** Showing 4 disconnected boxes labeled `A B C D` with `queue.push(neighbor)` does not demonstrate adjacency, frontiers, or BFS level-order expansion.
4. **Accurate Core Concepts Elsewhere:** `ArrayVisualizer` two-pointer trace, `LinkedListVisualizer` `NULL` termination, and `TreeVisualizer` pre-order DFS sequence are conceptually accurate for introductory students.
