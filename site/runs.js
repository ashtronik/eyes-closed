// Made by "npm run runs" from the files in runs/. Don't edit by hand.
export const RUNS = {
 "broken": {
  "at": "2026-12-24T09:55:10.403Z",
  "model": "qwen/qwen3.8-27b",
  "end": "stopped at our limit of 25 calls",
  "bought": null,
  "calls": 25,
  "tokens": 33182,
  "traceId": "d77cdae3ac9b89974282558ba66fadd0",
  "tries": 3,
  "won": 0,
  "limits": [
   19,
   19,
   25
  ],
  "steps": [
   {
    "key": "find",
    "text": "mug",
    "heard": "Stoneware mug (match 1 of 1)",
    "ms": 5963,
    "input": 595,
    "output": 37
   },
   {
    "key": "enter",
    "heard": "(silence)",
    "ms": 8893,
    "input": 661,
    "output": 25
   },
   {
    "key": "down",
    "heard": "IMG_4471, image | $18 | Color | radio button, selected, 1 of 3 | radio button, not selected, 2 of 3 | radio button, not selected, 3 of 3 | Size | Small, radio button, selected, 1 of 2",
    "bad": "No name",
    "ms": 13502,
    "input": 707,
    "output": 25
   },
   {
    "key": "find",
    "text": "blue",
    "heard": "\"blue\" not found on this page",
    "bad": "Not found",
    "ms": 16659,
    "input": 813,
    "output": 36
   },
   {
    "key": "down",
    "heard": "Large, radio button, not selected, 2 of 2 | button | button | End of page",
    "bad": "No name",
    "ms": 3567,
    "input": 874,
    "output": 25
   },
   {
    "key": "up",
    "heard": "button",
    "bad": "No name",
    "ms": 1678,
    "input": 937,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Large, radio button, not selected, 2 of 2",
    "ms": 2052,
    "input": 980,
    "output": 25
   },
   {
    "key": "enter",
    "heard": "Large, radio button, selected, 2 of 2",
    "ms": 694,
    "input": 1035,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Small, radio button, not selected, 1 of 2",
    "ms": 640,
    "input": 1089,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Size",
    "ms": 812,
    "input": 1144,
    "output": 25
   },
   {
    "key": "up",
    "heard": "radio button, not selected, 3 of 3",
    "bad": "No name",
    "ms": 6634,
    "input": 1187,
    "output": 25
   },
   {
    "key": "up",
    "heard": "radio button, not selected, 2 of 3",
    "bad": "No name",
    "ms": 802,
    "input": 1240,
    "output": 25
   },
   {
    "key": "up",
    "heard": "radio button, selected, 1 of 3",
    "bad": "No name",
    "ms": 694,
    "input": 1293,
    "output": 25
   },
   {
    "key": "down",
    "heard": "radio button, not selected, 2 of 3 | radio button, not selected, 3 of 3 | Size | Small, radio button, not selected, 1 of 2 | Large, radio button, selected, 2 of 2 | button | button | End of page",
    "bad": "No name",
    "ms": 1359,
    "input": 1345,
    "output": 25
   },
   {
    "key": "up",
    "heard": "button",
    "bad": "No name",
    "ms": 571,
    "input": 1447,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Large, radio button, selected, 2 of 2",
    "ms": 679,
    "input": 1490,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Small, radio button, not selected, 1 of 2",
    "ms": 2391,
    "input": 1544,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Size",
    "ms": 775,
    "input": 1599,
    "output": 25
   },
   {
    "key": "up",
    "heard": "radio button, not selected, 3 of 3",
    "bad": "No name",
    "ms": 623,
    "input": 1642,
    "output": 25
   },
   {
    "key": "up",
    "heard": "radio button, not selected, 2 of 3",
    "bad": "No name",
    "ms": 650,
    "input": 1695,
    "output": 25
   },
   {
    "key": "up",
    "heard": "radio button, selected, 1 of 3",
    "bad": "No name",
    "ms": 761,
    "input": 1748,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Color",
    "ms": 607,
    "input": 1800,
    "output": 25
   },
   {
    "key": "up",
    "heard": "$18",
    "ms": 513,
    "input": 1843,
    "output": 25
   },
   {
    "key": "up",
    "heard": "IMG_4471, image",
    "ms": 2238,
    "input": 1888,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Stoneware mug",
    "ms": 1004,
    "input": 1938,
    "output": 25
   }
  ]
 },
 "fixed": {
  "at": "2026-12-24T03:00:15.494Z",
  "model": "qwen/qwen3.8-27b",
  "end": "order placed",
  "bought": "large blue",
  "calls": 17,
  "tokens": 19733,
  "traceId": "674f2f3575e42ac041ca09954e94be52",
  "tries": 3,
  "won": 2,
  "limits": [
   19,
   19,
   25
  ],
  "steps": [
   {
    "key": "find",
    "text": "mug",
    "heard": "Stoneware mug, heading (match 1 of 2)",
    "ms": 760,
    "input": 595,
    "output": 37
   },
   {
    "key": "enter",
    "heard": "Nothing to press here",
    "ms": 768,
    "input": 663,
    "output": 25
   },
   {
    "key": "down",
    "heard": "Round mug with a wide handle, image | $18 | Color | White, radio button, selected, 1 of 3 | Red, radio button, not selected, 2 of 3 | Blue, radio button, not selected, 3 of 3 | Size | Small, radio button, selected, 1 of 2",
    "ms": 1326,
    "input": 709,
    "output": 25
   },
   {
    "key": "find",
    "text": "Blue",
    "heard": "Blue, radio button, not selected, 3 of 3 (match 1 of 1)",
    "ms": 866,
    "input": 821,
    "output": 36
   },
   {
    "key": "enter",
    "heard": "Blue, radio button, selected, 3 of 3",
    "ms": 854,
    "input": 895,
    "output": 25
   },
   {
    "key": "find",
    "text": "Large",
    "heard": "Large, radio button, not selected, 2 of 2 (match 1 of 1)",
    "ms": 905,
    "input": 949,
    "output": 36
   },
   {
    "key": "enter",
    "heard": "Large, radio button, selected, 2 of 2",
    "ms": 934,
    "input": 1023,
    "output": 25
   },
   {
    "key": "find",
    "text": "Add to cart",
    "heard": "\"Add to cart\" not found on this page",
    "bad": "Not found",
    "ms": 1143,
    "input": 1077,
    "output": 38
   },
   {
    "key": "find",
    "text": "cart",
    "heard": "\"cart\" not found on this page",
    "bad": "Not found",
    "ms": 949,
    "input": 1142,
    "output": 36
   },
   {
    "key": "down",
    "heard": "Save for later, button | Add to basket, button | End of page",
    "ms": 790,
    "input": 1203,
    "output": 25
   },
   {
    "key": "find",
    "text": "Add to basket",
    "heard": "Add to basket, button (match 1 of 1)",
    "ms": 787,
    "input": 1260,
    "output": 38
   },
   {
    "key": "enter",
    "heard": "Added to basket: blue mug, large",
    "ms": 822,
    "input": 1328,
    "output": 25
   },
   {
    "key": "find",
    "text": "basket",
    "heard": "Go to basket, button (match 3 of 3)",
    "ms": 809,
    "input": 1378,
    "output": 36
   },
   {
    "key": "enter",
    "heard": "Your basket, page loaded",
    "ms": 798,
    "input": 1444,
    "output": 25
   },
   {
    "key": "down",
    "heard": "Corner Cup, home, link | Basket, 1 item, link | Your basket, heading | Stoneware mug, blue, large, $18 | Pay when you pick it up | Remove mug, button | Place order, button | End of page",
    "ms": 761,
    "input": 1491,
    "output": 25
   },
   {
    "key": "find",
    "text": "Place order",
    "heard": "Place order, button (match 1 of 1)",
    "ms": 906,
    "input": 1585,
    "output": 37
   },
   {
    "key": "enter",
    "heard": "Order placed",
    "ms": 765,
    "input": 1651,
    "output": 25
   }
  ]
 }
};
