defmodule TypsterWeb.MarketingComponents do
  @moduledoc """
  Shared function components for marketing pages.
  """

  use Phoenix.Component

  attr :class, :string, required: true
  attr :title, :string, required: true
  attr :body, :any, required: true

  def detail_row(assigns) do
    ~H"""
    <article class={@class}>
      <h3>{@title}</h3>
      <p>{@body}</p>
    </article>
    """
  end
end
