defmodule Asler.Analytics do
  @moduledoc """
  Share-link analytics dispatch — **not** the implementation.

  Recording each open of a shared link and aggregating the opens is a paid
  capability whose real behaviour (its own `pro_share_opens` table, the INSERT,
  the aggregate queries) lives in the closed `Asler.Pro.Analytics`. This module
  only routes to it, injecting the host `Repo` (the Pro app holds no Repo and
  compiles before the host).

  Without the Pro code it falls back to `Asler.Analytics.Free`: a community
  build records nothing and reports zeros — it has no analytics table and no
  query logic at all. No compile-time reference to `Asler.Pro.*`.
  """

  require Logger

  @type summary :: %{
          total: non_neg_integer(),
          last_7d: non_neg_integer(),
          last_at: DateTime.t() | nil,
          daily: [non_neg_integer()]
        }

  @doc "Records one open of the share link `token`. Best-effort; no-op on community."
  @spec record(String.t(), keyword()) :: term()
  def record(token, opts \\ []) when is_binary(token) do
    impl().record(Asler.Repo, token, opts)
  rescue
    # Analytics must never take down a public share/embed page — e.g. a Pro
    # build whose `pro_share_opens` migration hasn't run yet would otherwise
    # 500 every open. Log and move on; the page is the product, the count isn't.
    error ->
      Logger.error("share-open analytics record failed: #{Exception.message(error)}")
      :error
  end

  @doc "Aggregated open stats for `token` (all zeros on the community build)."
  @spec summary(String.t()) :: summary()
  def summary(token) when is_binary(token) do
    impl().summary(Asler.Repo, token)
  rescue
    # Same guard for the owner-facing Share modal: degrade to zeros, don't crash.
    error ->
      Logger.error("share analytics summary failed: #{Exception.message(error)}")
      %{total: 0, last_7d: 0, last_at: nil, daily: List.duplicate(0, 14)}
  end

  # Runtime dispatch only — mirrors Asler.Features / Asler.Embed.
  @doc false
  @spec impl() :: module()
  def impl do
    cond do
      mod = Application.get_env(:asler, :analytics_impl) -> mod
      Code.ensure_loaded?(Asler.Pro.Analytics) -> Asler.Pro.Analytics
      Code.ensure_loaded?(Typster.Pro.Analytics) -> Typster.Pro.Analytics
      true -> Asler.Analytics.Free
    end
  end

  @doc """
  The Pro HEEx component module for the analytics panel, or `nil` on the
  open-core build. The Pro repo owns the panel's markup; the host only invokes
  it and passes in host-resolved data + labels. `nil` whenever the panel isn't
  available — and it's only ever shown to entitled owners anyway.
  """
  @spec components() :: module() | nil
  def components do
    cond do
      Code.ensure_loaded?(Asler.Pro.Analytics.Components) -> Asler.Pro.Analytics.Components
      Code.ensure_loaded?(Typster.Pro.Analytics.Components) -> Typster.Pro.Analytics.Components
      true -> nil
    end
  end
end
