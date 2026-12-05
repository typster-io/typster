defmodule TypsterWeb.Components.UI.Dialog do
  @moduledoc """
  Dialog (modal) component aligned with Typster theme tokens.
  """
  use Phoenix.Component
  import TypsterWeb.CoreComponents, only: [icon: 1]

  @doc """
  Renders a dialog overlay and container.

  ## Examples

      <.dialog id="my-dialog" open={@dialog_open} on_close="close_dialog">
        <.dialog_header>
          <.dialog_title>Dialog Title</.dialog_title>
          <.dialog_description>Dialog description</.dialog_description>
        </.dialog_header>
        <.dialog_body>
          <p>Dialog content goes here</p>
        </.dialog_body>
        <.dialog_footer>
          <.button variant="ghost" phx-click="close_dialog">Cancel</.button>
          <.button>Save</.button>
        </.dialog_footer>
      </.dialog>
  """
  attr :id, :string, required: true
  attr :open, :boolean, required: true
  attr :on_close, :string, required: true
  attr :size, :string, default: "md", values: ["sm", "md", "lg", "xl", "full"]
  attr :class, :string, default: ""

  slot :inner_block, required: true

  def dialog(assigns) do
    ~H"""
    <div
      id={@id}
      class={[
        "fixed inset-0 z-50",
        !@open && "hidden"
      ]}
      role="dialog"
      aria-modal="true"
      aria-labelledby={"#{@id}-title"}
    >
      <div
        class="fixed inset-0 bg-[var(--mk-scrim)] transition-opacity motion-reduce:transition-none"
        phx-click={@on_close}
      >
      </div>

      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4">
          <div
            class={[
              "relative w-full rounded-lg border border-[var(--mk-bd)] bg-[var(--mk-bg)] text-[var(--mk-fg)] shadow-[var(--mk-sh-lg)]",
              dialog_size(@size),
              "animate-in fade-in-0 duration-150 motion-reduce:animate-none",
              @class
            ]}
            phx-click-away={@on_close}
          >
            {render_slot(@inner_block)}
          </div>
        </div>
      </div>
    </div>
    """
  end

  defp dialog_size("sm"), do: "max-w-sm"
  defp dialog_size("md"), do: "max-w-md"
  defp dialog_size("lg"), do: "max-w-lg"
  defp dialog_size("xl"), do: "max-w-xl"
  defp dialog_size("full"), do: "max-w-full mx-4"

  @doc """
  Renders the dialog header section.
  """
  attr :class, :string, default: ""
  slot :inner_block, required: true

  def dialog_header(assigns) do
    ~H"""
    <div class={["flex flex-col space-y-1.5 border-b border-[var(--mk-bd)] p-6", @class]}>
      {render_slot(@inner_block)}
    </div>
    """
  end

  @doc """
  Renders the dialog title.
  """
  attr :id, :string, default: nil
  attr :class, :string, default: ""

  slot :inner_block, required: true

  def dialog_title(assigns) do
    ~H"""
    <h2 class={["text-lg font-semibold text-[var(--mk-fg)]", @class]} id={@id && "#{@id}-title"}>
      {render_slot(@inner_block)}
    </h2>
    """
  end

  @doc """
  Renders the dialog description.
  """
  attr :class, :string, default: ""

  slot :inner_block, required: true

  def dialog_description(assigns) do
    ~H"""
    <p class={["text-sm text-[var(--mk-fg3)]", @class]}>
      {render_slot(@inner_block)}
    </p>
    """
  end

  @doc """
  Renders the dialog body section.
  """
  attr :class, :string, default: ""

  slot :inner_block, required: true

  def dialog_body(assigns) do
    ~H"""
    <div class={["p-6", @class]}>
      {render_slot(@inner_block)}
    </div>
    """
  end

  @doc """
  Renders the dialog footer section with action buttons.
  """
  attr :class, :string, default: ""

  slot :inner_block, required: true

  def dialog_footer(assigns) do
    ~H"""
    <div class={["flex items-center justify-end gap-2 border-t border-[var(--mk-bd)] p-6", @class]}>
      {render_slot(@inner_block)}
    </div>
    """
  end

  @doc """
  Renders the dialog close button.
  """
  attr :on_close, :string, required: true

  def dialog_close(assigns) do
    ~H"""
    <button
      type="button"
      phx-click={@on_close}
      class="absolute right-4 top-4 rounded-sm text-[var(--mk-fg3)] opacity-70 transition-opacity hover:bg-[var(--mk-bg2)] hover:text-[var(--mk-fg)] hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-[var(--mk-pri)] focus:ring-offset-2 focus:ring-offset-[var(--mk-bg)] disabled:pointer-events-none motion-reduce:transition-none"
    >
      <.icon name="hero-x-mark" class="w-4 h-4" />
      <span class="sr-only">Close</span>
    </button>
    """
  end
end
