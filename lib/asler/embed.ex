defmodule Asler.Embed do
  @moduledoc """
  Dispatch point for the public `/embed/:token` policy — **not** the policy
  itself. Whether an embed is an editable sandbox, unbranded, and which footer
  CTA it shows are paid capabilities, so the actual logic lives in the closed
  `Asler.Pro.Embed`. This module only routes to it.

  The open-core build carries **none** of that logic: with the Pro code absent it
  falls back to `Asler.Embed.Free`, which locks every embed down (read-only,
  branded, fixed CTA). A community deployment therefore cannot produce a Pro
  embed at all — there is no host-side flag to flip, because the rules don't
  exist in the host. No compile-time reference to `Asler.Pro.*`
  (mirrors `Asler.Features`).
  """

  alias Asler.Accounts.Scope

  @type cta :: %{mode: :open | :signup | :fork | :none}
  @type t :: %{editable: boolean(), unbranded: boolean(), cta: cta()}

  @doc """
  The embed policy for the link `owner_scope` and the embed's query `params`,
  resolved by the active implementation (`Asler.Pro.Embed` when compiled in,
  otherwise the locked-down `Asler.Embed.Free`).
  """
  @spec policy(Scope.t() | nil, map()) :: t()
  def policy(owner_scope, params) when is_map(params), do: impl().policy(owner_scope, params)

  # Runtime dispatch only — never a compile-time mention of Asler.Pro.*.
  #
  # The `cond` (rather than a plain `if`) is deliberate: its first branch yields
  # an opaque value from `Application.get_env/2`, which widens the inferred return
  # type to `module()`. A bare `if … Asler.Pro.Embed … Asler.Embed.Free` would
  # let the compiler infer the literal target and flag `Asler.Pro.Embed.policy/2`
  # as undefined in the open-core build (no submodule). An explicit `:embed_impl`
  # override also lets tests inject a fake Pro impl. Mirrors `Asler.Features.impl/0`.
  @doc false
  @spec impl() :: module()
  def impl do
    cond do
      mod = Application.get_env(:asler, :embed_impl) -> mod
      Code.ensure_loaded?(Asler.Pro.Embed) -> Asler.Pro.Embed
      Code.ensure_loaded?(Typster.Pro.Embed) -> Typster.Pro.Embed
      true -> Asler.Embed.Free
    end
  end
end
