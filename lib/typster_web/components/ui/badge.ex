defmodule TypsterWeb.Components.UI.Badge do
  @moduledoc """
  Badge component aligned with Typster theme tokens.
  """
  use Phoenix.Component

  @doc """
  Renders a badge with the given variant.

  ## Variants

  * `default` - Gray background
  * `secondary` - Light gray background
  * `outline` - Gray border with transparent background
  * `destructive` - Red background
  * `success` - Green background
  * `warning` - Yellow background

  ## Examples

      <.badge>Default</.badge>
      <.badge variant="secondary">Secondary</.badge>
      <.badge variant="success">Success</.badge>
      <.badge variant="destructive">Error</.badge>
  """
  attr :variant, :string,
    default: "default",
    values: ["default", "secondary", "outline", "destructive", "success", "warning"]

  attr :class, :string, default: ""
  slot :inner_block, required: true

  def badge(assigns) do
    ~H"""
    <div class={[
      badge_classes(@variant),
      @class
    ]}>
      {render_slot(@inner_block)}
    </div>
    """
  end

  defp badge_classes(variant) do
    variants = %{
      "default" => "bg-[var(--mk-bg3)] text-[var(--mk-fg)]",
      "secondary" => "mk-badge-default",
      "outline" => "border border-[var(--mk-bd)] text-[var(--mk-fg2)]",
      "destructive" => "mk-badge-error",
      "success" => "mk-badge-success",
      "warning" => "mk-badge-warning"
    }

    ["mk-badge", variants[variant]]
  end
end
