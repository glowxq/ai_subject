# 集合的概念与运算

## 一、集合的概念

**集合**是指具有某种特定性质的对象的全体。集合中的每个对象称为**元素**。

集合中的元素具有三个特性：

- **确定性**：给定一个集合，任何一个对象是否属于这个集合是确定的。
- **互异性**：集合中的元素互不相同。
- **无序性**：集合中的元素没有先后顺序。

常用数集记号：

- 自然数集 $\mathbb{N}$，正整数集 $\mathbb{N}^*$ 或 $\mathbb{N}_+$
- 整数集 $\mathbb{Z}$，有理数集 $\mathbb{Q}$，实数集 $\mathbb{R}$

## 二、元素与集合的关系

若 $a$ 是集合 $A$ 的元素，记作 $a \in A$；否则记作 $a \notin A$。

## 三、集合间的关系

- **子集**：若集合 $A$ 中任意元素都属于集合 $B$，则 $A \subseteq B$。
- **真子集**：若 $A \subseteq B$ 且 $A \neq B$，则 $A \subsetneq B$。
- **相等**：若 $A \subseteq B$ 且 $B \subseteq A$，则 $A = B$。

## 四、集合的运算

设全集为 $U$，集合 $A$、$B$：

- **交集**：$A \cap B = \{x \mid x \in A \text{ 且 } x \in B\}$
- **并集**：$A \cup B = \{x \mid x \in A \text{ 或 } x \in B\}$
- **补集**：$\complement_U A = \{x \mid x \in U \text{ 且 } x \notin A\}$

## 五、典型例题

**例**：设 $A = \{x \mid -1 \le x < 3\}$，$B = \{x \mid x > 1\}$，求 $A \cap B$。

**解**：取两集合公共部分，得 $A \cap B = \{x \mid 1 < x < 3\}$。
