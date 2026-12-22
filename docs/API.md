# REST API reference

Local base URL: `http://localhost:8080/api`. Protected endpoints require `Authorization: Bearer <JWT>`. Access below reflects the current Spring Security configuration, not a proposed policy.

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | Public | Register |
| POST | /auth/login | Public | Log in |
| GET | /products | Public | Search and paginate |
| GET | /products/{id} | Public | Product details |
| POST | /products | Authenticated | Create listing |
| PUT | /products/{id} | Owner | Update listing |
| DELETE | /products/{id} | Owner | Delete listing (not sold) |
| GET | /categories | Public | List categories |
| POST | /categories | ADMIN | Create category |
| POST | /images/upload | Public (current) | Upload multipart image |
| POST | /orders/purchase/{productId} | Authenticated | Reserve product |
| GET | /orders/my | Authenticated | Buyer orders |
| GET | /orders/selling | Authenticated | Seller orders |
| PUT | /orders/{orderId}/accept | Seller | Accept pending request |
| PUT | /orders/{orderId}/reject | Seller | Reject pending request |
| GET | /reviews/product/{productId} | Authenticated | Product reviews |
| POST | /reviews | Buyer of accepted order | Submit review |
| GET | /wishlist | Authenticated | Saved product IDs |
| POST | /wishlist/{productId} | Authenticated | Save product |
| DELETE | /wishlist/{productId} | Authenticated | Remove saved product |

## Examples

Register with JSON:

```json
{"name":"Demo User","email":"demo@example.com","password":"example-password"}
```

Login accepts email and password. Use the returned JWT for protected requests.

Search with optional `keyword`, `categoryId`, zero-based `page` (default 0) and `size` (default 12, capped at 50):

```bash
curl 'http://localhost:8080/api/products?keyword=laptop&page=0&size=12'
```

Create/update listing fields: `title`, `description`, `price`, `productCondition` (enum from source), `categoryId`, `imageUrls` (optional; service keeps up to five). Title is at most 150 characters and price must be at least 0.01.

Upload an image using multipart field `image`; response contains `url`:

```bash
curl -F 'image=@photo.jpg' http://localhost:8080/api/images/upload
```

Purchase request (replace ID and token):

```bash
curl -X POST -H 'Authorization: Bearer YOUR_TOKEN' http://localhost:8080/api/orders/purchase/1
```

Review body:

```json
{"orderId":1,"rating":5,"comment":"Item matched the description."}
```

Ratings are 1–5; comment is required and at most 2000 characters. Only the buyer of an accepted order may review it, once per order.

## Notes

Successful creates commonly return 201; product and wishlist deletes return 204. Product search returns a Spring Page response. No payment gateway is documented because the current order flow is a reservation and seller-decision workflow.
