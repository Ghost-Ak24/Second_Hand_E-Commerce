// @vitest-environment jsdom
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import {
  cleanup,
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from "@testing-library/react";
import App from "./App";

const item = {
  id: 7,
  title: "Studio headset",
  sellerId: 9,
  price: 99,
  status: "AVAILABLE",
  categoryId: 1,
  productCondition: "GOOD",
  imageUrls: ["/audio.jpg"],
  description: "Used",
};
const member = {
  userId: 2,
  name: "Sam",
  email: "sam@example.invalid",
  role: "USER",
  token: "test",
};
const categories = [{ id: 1, name: "Electronics" }];
const requests = [];
const reply = (body, status = 200) =>
  new Response(JSON.stringify(body), { status });
let handlers;
function open(path, user) {
  history.replaceState(null, "", path);
  if (user) {
    localStorage.setItem("token", user.token);
    localStorage.setItem("user", JSON.stringify(user));
  }
  render(<App />);
}
beforeEach(() => {
  requests.length = 0;
  handlers = {
    "GET /products": () => reply({ content: [item], totalPages: 2 }),
    "GET /products/7": () => reply(item),
    "GET /categories": () => reply(categories),
    "GET /wishlist": () => reply([7]),
    "GET /reviews/product/7": () => reply([]),
    "GET /orders/my": () =>
      reply([
        { id: 3, status: "ACCEPTED", amount: 99, productTitle: item.title },
      ]),
    "GET /orders/selling": () => reply([]),
  };
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url, opts) => {
      const key =
        (opts.method || "GET") +
        " " +
        new URL(url).pathname.replace(/^\/api/, "");
      requests.push(key);
      if (!handlers[key]) throw new Error("Unexpected request: " + key);
      return handlers[key](opts);
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});
it("opens a public listing without calling protected endpoints", async () => {
  open("/");
  fireEvent.click(await screen.findByRole("link", { name: item.title }));
  await screen.findByText(/to read buyer reviews/);
  expect(requests).toEqual([
    "GET /categories",
    "GET /products",
    "GET /products/7",
  ]);
});
it("shows a listing even if reviews return 403", async () => {
  handlers["GET /reviews/product/7"] = () => reply({}, 403);
  open("/products/7", member);
  await screen.findByText(/Reviews are unavailable/);
  expect(screen.getByRole("heading", { name: item.title })).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Remove from wishlist" }),
  ).toBeTruthy();
});
it("retains the listing across login and registration", async () => {
  handlers["POST /auth/register"] = () => reply(member, 201);
  open("/products/7");
  fireEvent.click(
    await screen.findByRole("button", { name: "Request to buy" }),
  );
  fireEvent.click(
    await within(screen.getByRole("main")).findByRole("link", {
      name: "Create account",
    }),
  );
  fireEvent.submit(
    (await screen.findByRole("button", { name: "Create account" })).closest(
      "form",
    ),
  );
  await screen.findByText("No reviews yet.");
  expect(location.pathname).toBe("/products/7");
});
it("updates search, category and page parameters", async () => {
  open("/products?keyword=studio");
  fireEvent.click(await screen.findByRole("button", { name: "Electronics" }));
  await waitFor(() =>
    expect(location.search).toBe("?keyword=studio&categoryId=1"),
  );
  fireEvent.click(await screen.findByRole("button", { name: "Next page" }));
  await waitFor(() => expect(location.search).toContain("page=1"));
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  await waitFor(() => expect(location.search).toBe("?categoryId=1"));
});
it("restores saved hearts on the home page", async () => {
  open("/", member);
  await screen.findByRole("button", { name: "Remove from wishlist" });
});
it("loads a wishlist and removes the saved item", async () => {
  handlers["DELETE /wishlist/7"] = () => {
    handlers["GET /wishlist"] = () => reply([]);
    return new Response(null, { status: 204 });
  };
  open("/wishlist", member);
  fireEvent.click(
    await screen.findByRole("button", { name: "Remove from wishlist" }),
  );
  await screen.findByText("Your wishlist is empty");
});
it("returns users to login on rejected session reads", async () => {
  handlers["GET /wishlist"] = () => reply({}, 403);
  open("/wishlist", member);
  await screen.findByText(/Your session expired/);
  expect(localStorage.getItem("token")).toBeNull();
});
it("shows the review failure inside the dialog and keeps the draft", async () => {
  handlers["POST /reviews"] = () =>
    reply({ message: "Something went wrong" }, 500);
  open("/orders", member);
  fireEvent.click(await screen.findByRole("button", { name: /Write review/ }));
  const dialog = within(screen.getByRole("dialog"));
  const comment = dialog.getByRole("textbox");
  fireEvent.change(comment, { target: { value: "Great item" } });
  fireEvent.click(dialog.getByRole("button", { name: "Submit" }));
  await dialog.findByRole("alert");
  expect(comment.value).toBe("Great item");
});
it("uploads a photo as multipart and previews it", async () => {
  let file;
  handlers["POST /images/upload"] = ({ body }) => {
    file = body.get("image");
    return reply({ url: "/audio.jpg" });
  };
  open("/sell", member);
  const field = await screen.findByLabelText(/Choose an image/);
  fireEvent.change(field, {
    target: {
      files: [new File(["image"], "sample.jpg", { type: "image/jpeg" })],
    },
  });
  await screen.findByRole("button", { name: "Remove image 1" });
  expect(file.name).toBe("sample.jpg");
});
it("opens and saves the owner's edit form", async () => {
  let edited;
  handlers["PUT /products/7"] = ({ body }) => {
    edited = JSON.parse(body);
    return reply(item);
  };
  open("/sell?edit=7", { ...member, userId: 9 });
  await screen.findByDisplayValue(item.title);
  fireEvent.click(screen.getByRole("button", { name: /Save changes/ }));
  await waitFor(() => expect(location.pathname).toBe("/products/7"));
  expect(edited.categoryId).toBe(1);
});
it("guards admin routes for ordinary accounts", async () => {
  open("/admin/categories", member);
  await screen.findByText("Explore listings");
  expect(location.pathname).toBe("/products");
});
it("creates a category and refreshes the admin list with simulated responses", async () => {
  handlers["POST /categories"] = ({ body }) => {
    const category = { id: 2, ...JSON.parse(body) };
    handlers["GET /categories"] = () => reply([...categories, category]);
    return reply(category, 201);
  };
  open("/admin/categories", { ...member, role: "ADMIN" });
  fireEvent.change(await screen.findByLabelText("New category"), {
    target: { value: "Cameras" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Add category" }));
  await screen.findByText("Cameras");
});
it("shows profile actions", async () => {
  open("/profile", member);
  await screen.findByText("Your profile");
});
it("renders a 404 with a home link", () => {
  open("/missing");
  expect(
    screen.getByRole("link", { name: "Return home" }).getAttribute("href"),
  ).toBe("/");
});

it("logs in and returns to a protected URL with query parameters", async () => {
  handlers["POST /auth/login"] = () => reply({ ...member, userId: 9 });
  open("/sell?edit=7");
  fireEvent.submit(
    (await screen.findByRole("button", { name: "Log in" })).closest("form"),
  );
  await screen.findByDisplayValue(item.title);
  expect(location.search).toBe("?edit=7");
});
it("does not expire a valid session for an admin permission error", async () => {
  handlers["POST /categories"] = () =>
    reply({ message: "Permission denied" }, 403);
  open("/admin/categories", { ...member, role: "ADMIN" });
  fireEvent.change(await screen.findByLabelText("New category"), {
    target: { value: "Cameras" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Add category" }));
  await screen.findByText("Permission denied");
  expect(localStorage.getItem("token")).toBe(member.token);
});
