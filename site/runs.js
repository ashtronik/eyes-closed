// Made by "npm run runs" from the files in runs/. Don't edit by hand.
export const RUNS = {
 "broken": {
  "at": "2026-12-23T15:45:21.887Z",
  "model": "qwen/qwen3.8-27b",
  "end": "stopped at our limit of 19 calls",
  "bought": null,
  "calls": 19,
  "tokens": 22020,
  "traceId": "a6d95649cabdd93c3f2701814b8ac6a1",
  "tries": 2,
  "won": 0,
  "limits": [
   19,
   19
  ],
  "steps": [
   {
    "key": "find",
    "text": "mug",
    "heard": "Stoneware mug (match 1 of 1)",
    "ms": 1131,
    "input": 595,
    "output": 37
   },
   {
    "key": "enter",
    "heard": "(silence)",
    "ms": 743,
    "input": 661,
    "output": 25
   },
   {
    "key": "down",
    "heard": "IMG_4471, image | $18 | Color | radio button, selected, 1 of 3 | radio button, not selected, 2 of 3 | radio button, not selected, 3 of 3 | Size | Small, radio button, selected, 1 of 2",
    "bad": "No name",
    "ms": 802,
    "input": 707,
    "output": 25
   },
   {
    "key": "find",
    "text": "blue",
    "heard": "\"blue\" not found on this page",
    "bad": "Not found",
    "ms": 850,
    "input": 813,
    "output": 36
   },
   {
    "key": "down",
    "heard": "Large, radio button, not selected, 2 of 2 | button | button | End of page",
    "bad": "No name",
    "ms": 795,
    "input": 874,
    "output": 25
   },
   {
    "key": "up",
    "heard": "button",
    "bad": "No name",
    "ms": 787,
    "input": 937,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Large, radio button, not selected, 2 of 2",
    "ms": 911,
    "input": 980,
    "output": 25
   },
   {
    "key": "enter",
    "heard": "Large, radio button, selected, 2 of 2",
    "ms": 885,
    "input": 1035,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Small, radio button, not selected, 1 of 2",
    "ms": 2350,
    "input": 1089,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Size",
    "ms": 870,
    "input": 1144,
    "output": 25
   },
   {
    "key": "up",
    "heard": "radio button, not selected, 3 of 3",
    "bad": "No name",
    "ms": 820,
    "input": 1187,
    "output": 25
   },
   {
    "key": "up",
    "heard": "radio button, not selected, 2 of 3",
    "bad": "No name",
    "ms": 804,
    "input": 1240,
    "output": 25
   },
   {
    "key": "enter",
    "heard": "radio button, selected, 2 of 3",
    "bad": "No name",
    "ms": 1007,
    "input": 1293,
    "output": 25
   },
   {
    "key": "down",
    "heard": "radio button, not selected, 3 of 3 | Size | Small, radio button, not selected, 1 of 2 | Large, radio button, selected, 2 of 2 | button | button | End of page",
    "bad": "No name",
    "ms": 908,
    "input": 1345,
    "output": 25
   },
   {
    "key": "up",
    "heard": "button",
    "bad": "No name",
    "ms": 1070,
    "input": 1435,
    "output": 25
   },
   {
    "key": "enter",
    "heard": "(silence)",
    "bad": "Silence",
    "ms": 965,
    "input": 1478,
    "output": 25
   },
   {
    "key": "down",
    "heard": "button | End of page",
    "bad": "No name",
    "ms": 1475,
    "input": 1524,
    "output": 25
   },
   {
    "key": "up",
    "heard": "button",
    "bad": "No name",
    "ms": 1874,
    "input": 1571,
    "output": 25
   },
   {
    "key": "enter",
    "heard": "(silence)",
    "bad": "Silence",
    "ms": 1460,
    "input": 1614,
    "output": 25
   }
  ]
 },
 "fixed": {
  "at": "2026-12-23T23:11:04.147Z",
  "model": "qwen/qwen3.8-27b",
  "end": "stopped at our limit of 19 calls",
  "bought": null,
  "calls": 19,
  "tokens": 22566,
  "traceId": "05384e761f4e2b111702c76c29400601",
  "tries": 2,
  "won": 1,
  "limits": [
   19,
   19
  ],
  "steps": [
   {
    "key": "find",
    "text": "mug",
    "heard": "Stoneware mug, heading (match 1 of 2)",
    "ms": 926,
    "input": 595,
    "output": 37
   },
   {
    "key": "enter",
    "heard": "Nothing to press here",
    "ms": 878,
    "input": 663,
    "output": 25
   },
   {
    "key": "down",
    "heard": "Round mug with a wide handle, image | $18 | Color | White, radio button, selected, 1 of 3 | Red, radio button, not selected, 2 of 3 | Blue, radio button, not selected, 3 of 3 | Size | Small, radio button, selected, 1 of 2",
    "ms": 714,
    "input": 709,
    "output": 25
   },
   {
    "key": "down",
    "heard": "Large, radio button, not selected, 2 of 2 | Save for later, button | Add to basket, button | End of page",
    "ms": 840,
    "input": 821,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Save for later, button",
    "ms": 756,
    "input": 892,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Large, radio button, not selected, 2 of 2",
    "ms": 715,
    "input": 939,
    "output": 25
   },
   {
    "key": "enter",
    "heard": "Large, radio button, selected, 2 of 2",
    "ms": 699,
    "input": 994,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Small, radio button, not selected, 1 of 2",
    "ms": 764,
    "input": 1048,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Size",
    "ms": 750,
    "input": 1103,
    "output": 25
   },
   {
    "key": "up",
    "heard": "Blue, radio button, not selected, 3 of 3",
    "ms": 941,
    "input": 1146,
    "output": 25
   },
   {
    "key": "enter",
    "heard": "Blue, radio button, selected, 3 of 3",
    "ms": 1035,
    "input": 1201,
    "output": 25
   },
   {
    "key": "down",
    "heard": "Size | Small, radio button, not selected, 1 of 2 | Large, radio button, selected, 2 of 2 | Save for later, button | Add to basket, button | End of page",
    "ms": 1074,
    "input": 1255,
    "output": 25
   },
   {
    "key": "find",
    "text": "Add to basket",
    "heard": "Add to basket, button (match 1 of 1)",
    "ms": 932,
    "input": 1341,
    "output": 38
   },
   {
    "key": "enter",
    "heard": "Added to basket: blue mug, large",
    "ms": 945,
    "input": 1409,
    "output": 25
   },
   {
    "key": "find",
    "text": "basket",
    "heard": "Go to basket, button (match 3 of 3)",
    "ms": 836,
    "input": 1459,
    "output": 36
   },
   {
    "key": "enter",
    "heard": "Your basket, page loaded",
    "ms": 893,
    "input": 1525,
    "output": 25
   },
   {
    "key": "find",
    "text": "checkout",
    "heard": "\"checkout\" not found on this page",
    "bad": "Not found",
    "ms": 968,
    "input": 1572,
    "output": 36
   },
   {
    "key": "down",
    "heard": "Corner Cup, home, link | Basket, 1 item, link | Your basket, heading | Stoneware mug, blue, large, $18 | Pay when you pick it up | Remove mug, button | Place order, button | End of page",
    "ms": 913,
    "input": 1633,
    "output": 25
   },
   {
    "key": "find",
    "text": "Place order",
    "heard": "Place order, button (match 1 of 1)",
    "ms": 849,
    "input": 1727,
    "output": 37
   }
  ]
 }
};
