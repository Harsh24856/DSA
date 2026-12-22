Everything so far was tokens. A language model eats a list of vectors, and it does not care where they come from. So here is the whole idea of this lesson: **turn a picture into vectors of the same size, and put them in the list**.

## Step 1: cut the picture into tiles

A picture has no words, so we make some. Cut it into squares of 14 × 14 pixels. Each square is a **patch**, and each patch becomes one token.

$$ \text{tokens} = \frac{H}{P} \times \frac{W}{P} $$

224 × 224 pixels: 224 / 14 = 16, and 16 × 16 = 256 tokens.

!fig s10-patch-grid

Each patch has 14 × 14 × 3 = 588 numbers (three colours). One linear layer turns them into a vector. Add a position, run a transformer **without** the causal mask (a patch may look everywhere). That is a **Vision Transformer**, ViT.

## Step 2: does a picture vector mean anything?

It should live in the same world as words. **CLIP** did that with a trick you know from [[embedding-models]]: take 400 million pictures with their captions, pull each picture toward its caption, push it away from the others.

After that, the picture of a dog and the text "a photo of a dog" lie close together. You can classify without any training: compare the picture with "a photo of a cat", "a photo of a dog", take the closest.

## Step 3: hand it to the language model

The vision vectors have, say, 1024 numbers, the language model wants 4096. A small MLP translates. It is called the **projector**.

Now put them in the row:

[256 image tokens] [What] [is] [in] [the] [picture] [?]

and let the language model continue. That is all. It "sees".

!flow g-vision

| Design | How | Good at |
| CLIP style | two encoders, compare | search, sorting |
| Encoder and projector | image tokens into an LLM | questions, documents |
| Native multimodal | trained on both from the start | best, and most expensive |

Often only the projector is trained at first. The eye and the brain exist already, you only build the nerve.

?? What does the projector do?
* It turns vision vectors into the size and space of the language model
- It cuts the image into patches
- It writes the caption
= Without it the vectors have the wrong size, and would mean nothing to the language model.

## Pictures cost tokens

Double the width and the height: 448 × 448 gives 32 × 32 = 1024 tokens. **Four** times as many. A screenshot in full size can cost more than your whole prompt.

!play s10-patches

But too small is bad too: an invoice shrunk to 224 pixels cannot be read, by you or by the model. Large pictures are therefore cut into **tiles**, each in full detail, plus one small overview.

> Crop to the important part first. It is cheaper **and** more accurate.

!mermaid 1

## Build it in PyTorch

```torch
import torch
import torch.nn as nn

class Eye(nn.Module):
    def __init__(self, size=224, patch=14, d=64):
        super().__init__()
        self.cut = nn.Conv2d(3, d, kernel_size=patch, stride=patch)     # one step per patch
        self.pos = nn.Parameter(torch.zeros(1, (size // patch) ** 2, d))
        layer = nn.TransformerEncoderLayer(d, nhead=4, dim_feedforward=128, batch_first=True, norm_first=True)
        self.body = nn.TransformerEncoder(layer, num_layers=2, enable_nested_tensor=False)

    def forward(self, img):
        x = self.cut(img).flatten(2).transpose(1, 2)                    # (B, patches, d)
        return self.body(x + self.pos)

eye = Eye()
projector = nn.Sequential(nn.Linear(64, 256), nn.GELU(), nn.Linear(256, 256))
words = nn.Embedding(1000, 256)

img = torch.randn(1, 3, 224, 224)
question = torch.tensor([[5, 8, 13, 21]])
seq = torch.cat([projector(eye(img)), words(question)], dim=1)
print(tuple(eye(img).shape))
print(tuple(seq.shape))
```
```out
(1, 256, 64)
(1, 260, 256)
```

| Line | What it does |
| `Conv2d(kernel=14, stride=14)` | cuts and projects in one step: the stamp jumps a whole patch |
| `flatten(2).transpose(1, 2)` | from a grid to a row of tokens |
| `torch.cat(..., dim=1)` | image tokens, then word tokens: one sequence of 256 + 4 = 260 |

The rest is the decoder you built in [[transformer-block]]. It never learns that some of its tokens were once pixels.

## Where they fail

Counting many things, exact positions, small text, "left" and "right". If you extract data from documents, use a schema ([[structured-output]]) and check the numbers in code: do the lines add up to the total?
