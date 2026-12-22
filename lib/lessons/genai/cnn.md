An MLP can look at a picture, but only after you flatten it: 28 × 28 pixels become a list of 784 numbers. In that list the network no longer knows which pixels were neighbours. A **convolution** keeps the picture a picture.

## Why not just use a dense layer?

| Problem | What happens |
| Too many weights | a 224 × 224 colour photo has 150528 numbers; one hidden layer of 1000 needs 150 million weights |
| No neighbours | the pixel above and the pixel at the other corner look the same to the layer |
| No sharing | a cat learned in the left corner is unknown in the right corner |

What we want: a small detector that looks at a **small patch**, and is reused **everywhere**.

## The kernel: a small stamp that slides

A kernel is a little grid of weights, say 3 × 3. Put it on the picture, multiply the numbers that lie on top of each other, add them all up. That gives **one** output number. Move one step to the right and repeat.

By hand. The kernel looks for a dark to bright edge:

| Patch | | | Kernel | | |
| 0 | 0 | 9 | -1 | 0 | 1 |
| 0 | 0 | 9 | -1 | 0 | 1 |
| 0 | 0 | 9 | -1 | 0 | 1 |

Three rows, each gives 0 × -1 + 0 × 0 + 9 × 1 = 9. Together 27: a strong "yes, an edge is here". On a flat patch of all 9s, each row gives -9 + 9 = 0: "nothing here".

Slide it yourself:

!play s2-conv

The grid of all answers is called a **feature map**. It is a map of *where* the pattern was found.

> The same 9 weights are used at every position. That is weight sharing, and it is why a conv layer is small and does not care where the cat is.

## How big is the output?

$$ \text{out} = \left\lfloor \frac{n - k + 2p}{s} \right\rfloor + 1 $$

- $n$ is the input size, $k$ the kernel size.
- $p$ is **padding**: rings of zeros around the picture, so the edges are seen too.
- $s$ is the **stride**: how far the kernel jumps.

A 28 × 28 image, 3 × 3 kernel, no padding, stride 1: 28 - 3 + 1 = 26. With padding 1: 28 - 3 + 2 + 1 = 28, the size stays.

## Channels and counting weights

One kernel finds one pattern. We want many, so a layer has many kernels, and each makes its own map. These maps are called **channels**.

A kernel always reads **all** input channels at once. So the number of weights is

$$ (k \times k \times C_{in} + 1) \times C_{out} $$

A colour image has 3 channels. 64 kernels of size 3 × 3: (3 × 3 × 3 + 1) × 64 = 1792 weights. The dense layer from before needed 150 million.

## Pooling: zoom out

After finding patterns, we usually do not need the exact pixel. **Max pooling** takes each 2 × 2 block and keeps only the largest number. The map becomes half as wide and half as high, and it has no weights at all.

Zooming out has a second effect: each number now stands for a bigger piece of the picture. That piece is the **receptive field**.

!fig s2-receptive

## The whole network

Stack them: convolution, ReLU, pooling, and again. Early layers find edges. Later layers combine edges into corners, and corners into eyes and wheels. At the end one dense layer decides.

!flow s2-cnn-stack

## Build it from scratch

```python run
import numpy as np

def conv2d(img, k):
    n, f = img.shape[0], k.shape[0]
    out = np.zeros((n - f + 1, n - f + 1))
    for i in range(out.shape[0]):
        for j in range(out.shape[1]):
            out[i, j] = np.sum(img[i:i+f, j:j+f] * k)     # lay on, multiply, add
    return out

img = np.array([[0, 0, 9, 9, 9]] * 5)                    # dark left, bright right
edge = np.array([[-1, 0, 1]] * 3)
print(conv2d(img, edge).astype(int))
```
```out
[[27 27  0]
 [27 27  0]
 [27 27  0]]
```

The map lights up at the edge and is 0 on the flat part.

## The same in PyTorch

```torch
import torch
import torch.nn as nn

net = nn.Sequential(
    nn.Conv2d(1, 8, kernel_size=3), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(8, 16, kernel_size=3), nn.ReLU(), nn.MaxPool2d(2),
    nn.Flatten(), nn.Linear(16 * 5 * 5, 10),
)
x = torch.randn(32, 1, 28, 28)
for layer in net:
    x = layer(x)
    print(type(layer).__name__, tuple(x.shape))
```
```out
Conv2d (32, 8, 26, 26)
ReLU (32, 8, 26, 26)
MaxPool2d (32, 8, 13, 13)
Conv2d (32, 16, 11, 11)
ReLU (32, 16, 11, 11)
MaxPool2d (32, 16, 5, 5)
Flatten (32, 400)
Linear (32, 10)
```

| Keras | PyTorch |
| `Conv2D(8, 3, activation="relu")` | `nn.Conv2d(1, 8, 3)` then `nn.ReLU()` |
| (batch, height, width, channels) | (batch, **channels**, height, width) |
| `padding="same"` | `padding=1` for a 3 × 3 kernel |

?? Why does a conv layer need so few weights?
* The same kernel is reused at every position
- It skips most of the pixels
- Pooling removes the weights
= Every position is read, but always with the same small set of weights.
