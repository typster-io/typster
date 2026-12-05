defmodule TypsterWeb.Components.UI.Button do
  @moduledoc """
  Button component aligned with Typster theme tokens.
  """
  use Phoenix.Component

  @doc """
  Renders a button with the given variant and size.

  ## Variants

  * `default` - Indigo background with white text
  * `ghost` - Transparent with gray hover state
  * `outline` - Gray border with gray hover state
  * `link` - Text button with indigo color and underline
  * `destructive` - Red background for destructive actions

  ## Sizes

  * `default` - h-10 px-4 py-2
  * `sm` - h-9 px-3
  * `lg` - h-11 px-8
  * `icon` - h-10 w-10 (square icon button)

  ## Examples

      <.button>Click me</.button>
      <.button variant="ghost">Cancel</.button>
      <.button size="sm">Small button</.button>
      <.button variant="outline">Outline</.button>
      <.button variant="destructive">Delete</.button>
      <.button size="icon">
        <.icon name="hero-plus" />
      </.button>
  """
  attr :type, :string, default: "button"

  attr :variant, :string,
    default: "default",
    values: ["default", "ghost", "outline", "link", "destructive"]

  attr :size, :string, default: "default", values: ["default", "sm", "lg", "icon"]
  attr :class, :string, default: ""
  attr :rest, :global, include: ~w(disabled form name value)

  slot :inner_block, required: true

  def button(assigns) do
    ~H"""
    <button
      type={@type}
      class={[
        button_classes(@variant, @size),
        @class
      ]}
      {@rest}
    >
      {render_slot(@inner_block)}
    </button>
    """
  end

  defp button_classes(variant, size) do
    base_classes =
      "inline-flex items-center justify-center rounded-md border border-transparent text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mk-pri)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--mk-bg)] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"

    variant_classes = %{
      "default" => "bg-[var(--mk-pri)] text-[var(--mk-on-pri)] hover:bg-[var(--mk-pri-h)]",
      "ghost" => "text-[var(--mk-fg2)] hover:bg-[var(--mk-bg2)] hover:text-[var(--mk-fg)]",
      "outline" =>
        "border-[var(--mk-bd)] bg-transparent text-[var(--mk-fg2)] hover:bg-[var(--mk-bg2)] hover:text-[var(--mk-fg)]",
      "link" =>
        "text-[var(--mk-pri)] underline-offset-4 hover:text-[var(--mk-pri-h)] hover:underline",
      "destructive" => "bg-[var(--mk-error)] text-[var(--mk-bg)] hover:bg-[var(--mk-error-h)]"
    }

    size_classes = %{
      "default" => "h-10 px-4 py-2",
      "sm" => "h-9 rounded-md px-3",
      "lg" => "h-11 rounded-md px-8",
      "icon" => "h-10 w-10"
    }

    [base_classes, variant_classes[variant], size_classes[size]]
  end
end
