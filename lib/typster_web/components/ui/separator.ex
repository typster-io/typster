defmodule TypsterWeb.Components.UI.Separator do
  @moduledoc """
  Separator component aligned with Typster theme tokens.
  """
  use Phoenix.Component

  @doc """
  Renders a horizontal or vertical separator line.

  ## Examples

      <.separator />
      <.separator orientation="vertical" />
  """
  attr :orientation, :string, default: "horizontal", values: ["horizontal", "vertical"]
  attr :class, :string, default: ""

  def separator(assigns) do
    ~H"""
    <div
      class={[
        separator_classes(@orientation),
        @class
      ]}
      role="separator"
    >
    </div>
    """
  end

  defp separator_classes("horizontal") do
    "h-px w-full shrink-0 bg-[var(--mk-bd)]"
  end

  defp separator_classes("vertical") do
    "h-full w-px shrink-0 bg-[var(--mk-bd)]"
  end
end
