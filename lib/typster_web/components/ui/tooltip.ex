defmodule TypsterWeb.Components.UI.Tooltip do
  @moduledoc """
  Tooltip component aligned with Typster theme tokens.
  """
  use Phoenix.Component

  @doc """
  Renders a tooltip that shows on hover.

  ## Examples

      <.tooltip content="This is a tooltip">
        <button>Hover me</button>
      </.tooltip>

      <.tooltip content="Longer tooltip text" position="top">
        <.button>Top tooltip</.button>
      </.tooltip>
  """
  attr :content, :string, required: true
  attr :position, :string, default: "top", values: ["top", "bottom", "left", "right"]
  attr :class, :string, default: ""
  attr :delay, :integer, default: 200

  slot :inner_block, required: true

  def tooltip(assigns) do
    ~H"""
    <div
      class="group relative inline-block"
      data-tooltip-delay={@delay}
    >
      {render_slot(@inner_block)}

      <div
        class={[
          "absolute z-50 rounded-md border border-[var(--mk-bd)] bg-[var(--mk-bg)] px-3 py-2 text-sm text-[var(--mk-fg)] shadow-[var(--mk-sh-md)]",
          "invisible pointer-events-none opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100",
          "transition-opacity duration-150 motion-reduce:transition-none",
          "whitespace-nowrap",
          tooltip_position(@position),
          @class
        ]}
        role="tooltip"
      >
        {@content}
      </div>
    </div>
    """
  end

  defp tooltip_position("top") do
    "bottom-full left-1/2 -translate-x-1/2 mb-2"
  end

  defp tooltip_position("bottom") do
    "top-full left-1/2 -translate-x-1/2 mt-2"
  end

  defp tooltip_position("left") do
    "right-full top-1/2 -translate-y-1/2 mr-2"
  end

  defp tooltip_position("right") do
    "left-full top-1/2 -translate-y-1/2 ml-2"
  end
end
