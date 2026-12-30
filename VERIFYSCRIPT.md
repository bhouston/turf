# VerifyScript contracts

The JSDoc comments of the functions below `packages/turf-*` contain contracts: `@requires` states
what a function needs, and `@ensures` states what it guarantees. VerifyScript proves them for all
inputs.

Run the check after installing dependencies and before building so the packages resolve each
other through their source files.

```sh
pnpm verify
```

Expected result: `66 verified, 0 diagnostics`.

The contracts cover the comparison of coordinates and boxes, the position of a point relative to a
line, vector helpers, the interpolation of contour lines, Bézier weights, sorting in the sweep
line, costs in the path search and random positions. A `@requires` that is narrower than the
documentation names a known limit of the function.
