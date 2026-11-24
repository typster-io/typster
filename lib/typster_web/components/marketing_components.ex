defmodule TypsterWeb.MarketingComponents do
  @moduledoc """
  Shared function components for marketing pages.
  """

  use Phoenix.Component

  attr :class, :string, default: "mk-detail"
  attr :icon_class, :string, default: "mk-detail-icon"
  attr :icon, :string, required: true
  slot :title, required: true
  slot :body, required: true

  def icon_card(assigns) do
    ~H"""
    <article class={@class}>
      <i data-lucide={@icon} class={@icon_class} aria-hidden="true"></i>
      <div>
        <h3>{render_slot(@title)}</h3>
        <p>{render_slot(@body)}</p>
      </div>
    </article>
    """
  end
end
