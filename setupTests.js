// // setupTests.js
// require("@testing-library/jest-dom");

// // Mock clipboard APIs
// Object.assign(navigator, {
//   clipboard: {
//     writeText: jest.fn(),
//     readText: jest.fn().mockResolvedValue("Mock clipboard text"),
//   },
// });

// Object.defineProperty(window, "ClipboardEvent", {
//   value: jest.fn().mockImplementation((type, props) => ({ type, ...props })),
// });


require("@testing-library/jest-dom");

Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn(),
    readText: jest.fn().mockResolvedValue("Mock clipboard text"),
  },
});

Object.defineProperty(window, "ClipboardEvent", {
  value: jest.fn().mockImplementation((type, props) => ({ type, ...props })),
});
