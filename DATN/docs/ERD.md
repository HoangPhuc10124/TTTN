# Entity Relationship Diagram (ERD)

```
[Users] (1) ------ (<) [Orders] (1) ------ (<) [OrderItems] (>) ------ (1) [Products]
  |                     |                                                   |
  | (1)                 | (1)                                               | (1)
  v                     v                                                   v
[Roles]            [Payments]                                        [ProductImages]
  ^
  | (1)
[Permissions]

[Categories] (1) ------ (<) [Products] (>) ------ (1) [Brands]
                               |
                               + ------ (<) [Reviews]
                               |
                               + ------ (<) [CartItems] (>) ------ (1) [Cart]
                               |
                               + ------ (<) [Wishlists] (>) ------ (1) [Users]
```
