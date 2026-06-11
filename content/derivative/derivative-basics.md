# 导数的概念与运算

## 一、导数的定义

函数 $y = f(x)$ 在 $x_0$ 处的导数定义为

$$f'(x_0) = \lim_{\Delta x \to 0} \frac{f(x_0 + \Delta x) - f(x_0)}{\Delta x}.$$

其几何意义为：曲线 $y = f(x)$ 在点 $(x_0, f(x_0))$ 处切线的斜率。

## 二、基本初等函数的导数公式

$$(C)' = 0, \quad (x^n)' = n x^{n-1}, \quad (\sin x)' = \cos x, \quad (\cos x)' = -\sin x,$$
$$(e^x)' = e^x, \quad (\ln x)' = \frac{1}{x}.$$

## 三、求导法则

$$[f(x) \pm g(x)]' = f'(x) \pm g'(x),$$
$$[f(x)g(x)]' = f'(x)g(x) + f(x)g'(x),$$
$$\left[\frac{f(x)}{g(x)}\right]' = \frac{f'(x)g(x) - f(x)g'(x)}{g^2(x)} \ (g(x) \neq 0).$$

## 四、典型例题

**例**：求 $f(x) = x^3 - 2x + 1$ 在 $x = 1$ 处的切线斜率。

**解**：$f'(x) = 3x^2 - 2$，故 $f'(1) = 3 - 2 = 1$，
即切线斜率为 $1$。
