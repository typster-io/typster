defmodule TypsterWeb.Components.UI.Breadcrumb do
  @moduledoc """
  Breadcrumb component aligned with Typster theme tokens.
  """
  use Phoenix.Component
  import TypsterWeb.CoreComponents, only: [icon: 1]

  @doc """
  Renders a breadcrumb navigation.

  ## Examples

      <.breadcrumb>
        <.breadcrumb_item>
          <.breadcrumb_link navigate="/projects">Projects</.breadcrumb_link>
        </.breadcrumb_item>
        <.breadcrumb_separator />
        <.breadcrumb_item>
          <.breadcrumb_page>My Project</.breadcrumb_page>
        </.breadcrumb_item>
      </.breadcrumb>
  """
  attr :class, :string, default: ""
  slot :inner_block, required: true

  def breadcrumb(assigns) do
    ~H"""
    <nav
      class={["flex items-center space-x-1 text-sm text-[var(--mk-fg3)]", @class]}
      aria-label="Breadcrumb"
    >
      {render_slot(@inner_block)}
    </nav>
    """
  end

  @doc """
  Renders a breadcrumb item (container).
  """
  attr :class, :string, default: ""
  slot :inner_block, required: true

  def breadcrumb_item(assigns) do
    ~H"""
    <li class={["flex items-center", @class]}>
      {render_slot(@inner_block)}
    </li>
    """
  end

  @doc """
  Renders a breadcrumb link (clickable).
  """
  attr :navigate, :string, required: true
  attr :patch, :string, default: nil
  attr :class, :string, default: ""
  slot :inner_block, required: true

  def breadcrumb_link(assigns) do
    ~H"""
    <.link
      navigate={@navigate}
      patch={@patch}
      class={[
        "text-[var(--mk-fg3)] transition-colors hover:text-[var(--mk-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mk-pri)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--mk-bg)] motion-reduce:transition-none",
        @class
      ]}
    >
      {render_slot(@inner_block)}
    </.link>
    """
  end

  @doc """
  Renders a breadcrumb page (current page, non-clickable).
  """
  attr :class, :string, default: ""
  slot :inner_block, required: true

  def breadcrumb_page(assigns) do
    ~H"""
    <span class={["font-medium text-[var(--mk-fg)]", @class]} aria-current="page">
      {render_slot(@inner_block)}
    </span>
    """
  end

  @doc """
  Renders a breadcrumb separator between items.
  """
  def breadcrumb_separator(assigns) do
    ~H"""
    <.icon name="hero-chevron-right" class="w-4 h-4 flex-shrink-0 text-[var(--mk-fg4)]" />
    """
  end
end
