// Made by "npm run runs" from the files in runs/. Don't edit by hand.
export const RUNS = {
 "broken": {
  "at": "2026-12-23T09:08:17.600Z",
  "model": "qwen/qwen3.8-27b",
  "end": "stopped at our limit of 19 calls",
  "bought": null,
  "calls": 19,
  "tokens": 21966,
  "tries": 1,
  "won": 0,
  "steps": [
   {
    "key": "find",
    "text": "mug",
    "heard": "Stoneware mug (match 1 of 1)"
   },
   {
    "key": "enter",
    "heard": "(silence)"
   },
   {
    "key": "down",
    "heard": "IMG_4471, image | $18 | Color | radio button, selected, 1 of 3 | radio button, not selected, 2 of 3 | radio button, not selected, 3 of 3 | Size | Small, radio button, selected, 1 of 2"
   },
   {
    "key": "find",
    "text": "blue",
    "heard": "\"blue\" not found on this page"
   },
   {
    "key": "down",
    "heard": "Large, radio button, not selected, 2 of 2 | button | button | End of page"
   },
   {
    "key": "up",
    "heard": "button"
   },
   {
    "key": "up",
    "heard": "Large, radio button, not selected, 2 of 2"
   },
   {
    "key": "enter",
    "heard": "Large, radio button, selected, 2 of 2"
   },
   {
    "key": "up",
    "heard": "Small, radio button, not selected, 1 of 2"
   },
   {
    "key": "up",
    "heard": "Size"
   },
   {
    "key": "up",
    "heard": "radio button, not selected, 3 of 3"
   },
   {
    "key": "up",
    "heard": "radio button, not selected, 2 of 3"
   },
   {
    "key": "up",
    "heard": "radio button, selected, 1 of 3"
   },
   {
    "key": "down",
    "heard": "radio button, not selected, 2 of 3 | radio button, not selected, 3 of 3 | Size | Small, radio button, not selected, 1 of 2 | Large, radio button, selected, 2 of 2 | button | button | End of page"
   },
   {
    "key": "up",
    "heard": "button"
   },
   {
    "key": "enter",
    "heard": "(silence)"
   },
   {
    "key": "down",
    "heard": "button | End of page"
   },
   {
    "key": "up",
    "heard": "button"
   },
   {
    "key": "enter",
    "heard": "(silence)"
   }
  ]
 },
 "fixed": {
  "at": "2026-12-23T09:04:41.724Z",
  "model": "qwen/qwen3.8-27b",
  "end": "order placed",
  "bought": "large blue",
  "calls": 13,
  "tokens": 13877,
  "tries": 1,
  "won": 1,
  "steps": [
   {
    "key": "down",
    "heard": "Corner Cup, home, link | Basket, empty, link | Stoneware mug, heading | Round mug with a wide handle, image | $18 | Color | White, radio button, selected, 1 of 3 | Red, radio button, not selected, 2 of 3"
   },
   {
    "key": "down",
    "heard": "Blue, radio button, not selected, 3 of 3 | Size | Small, radio button, selected, 1 of 2 | Large, radio button, not selected, 2 of 2 | Save for later, button | Add to basket, button | End of page"
   },
   {
    "key": "find",
    "text": "Blue",
    "heard": "Blue, radio button, not selected, 3 of 3 (match 1 of 1)"
   },
   {
    "key": "enter",
    "heard": "Blue, radio button, selected, 3 of 3"
   },
   {
    "key": "find",
    "text": "Large",
    "heard": "Large, radio button, not selected, 2 of 2 (match 1 of 1)"
   },
   {
    "key": "enter",
    "heard": "Large, radio button, selected, 2 of 2"
   },
   {
    "key": "find",
    "text": "Add to basket",
    "heard": "Add to basket, button (match 1 of 1)"
   },
   {
    "key": "enter",
    "heard": "Added to basket: blue mug, large"
   },
   {
    "key": "find",
    "text": "Basket",
    "heard": "Go to basket, button (match 3 of 3)"
   },
   {
    "key": "enter",
    "heard": "Your basket, page loaded"
   },
   {
    "key": "down",
    "heard": "Corner Cup, home, link | Basket, 1 item, link | Your basket, heading | Stoneware mug, blue, large, $18 | Pay when you pick it up | Remove mug, button | Place order, button | End of page"
   },
   {
    "key": "find",
    "text": "Place order",
    "heard": "Place order, button (match 1 of 1)"
   },
   {
    "key": "enter",
    "heard": "Order placed"
   }
  ]
 }
};
