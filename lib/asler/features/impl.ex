defmodule Asler.Features.Impl do
  @moduledoc """
  The behaviour every entitlements implementation follows.

  `Asler.Features.Free` (open core) implements this with `@behaviour`. The
  private `Asler.Pro.Features` implements it **by convention** — it cannot
  declare `@behaviour Asler.Features.Impl`, because `:asler_pro` is a
  dependency of `:asler` and compiles first, so this module is not visible to
  it at compile time. The contract therefore lives here as documentation and a
  Dialyzer surface for the host side.
  """

  alias Asler.Accounts.Scope

  @callback can?(Scope.t() | nil, Asler.Features.feature()) :: boolean()
end
