defmodule TypsterWeb.UserLive.Settings do
  use TypsterWeb, :live_view

  on_mount {TypsterWeb.UserAuth, :require_sudo_mode}

  alias Typster.Accounts

  @impl true
  def render(assigns) do
    ~H"""
    <Layouts.app flash={@flash} current_scope={@current_scope} active_page={:settings}>
      <main class="ts-main">
        <div class="ts-page ts-page--narrow">
          <header class="ts-pagehead">
            <h1 class="ts-h1">{gettext("settings.title")}</h1>
          </header>
          <section class="ts-settings-section">
            <h2 class="ts-h3">{gettext("settings.appearance.title")}</h2>
            <div>
              <div class="ts-prefrow">
                <span class="ts-prefrow__label">{gettext("settings.appearance.theme")}</span>
                <Layouts.theme_toggle />
              </div>
              <div class="ts-prefrow">
                <span class="ts-prefrow__label">{gettext("settings.appearance.accent")}</span>
                <div
                  class="ts-swatches"
                  id="accent-swatches"
                  role="group"
                  aria-label={gettext("settings.appearance.accent")}
                >
                  <button
                    :for={{key, hex} <- accent_swatches()}
                    type="button"
                    id={"accent-#{key}"}
                    phx-click="set_accent"
                    phx-value-accent={key}
                    class={["ts-swatch", @current_scope.user.accent_color == key && "is-active"]}
                    style={"--sw: #{hex}"}
                    aria-label={accent_label(key)}
                    aria-pressed={to_string(@current_scope.user.accent_color == key)}
                    title={accent_label(key)}
                  >
                  </button>
                </div>
              </div>
            </div>
          </section>

          <details
            id="settings-email"
            class="ts-settings-detail"
            phx-mounted={JS.ignore_attributes("open")}
          >
            <summary class="ts-disclosure">
              <span>{gettext("common.email")}</span>
              <span class="ts-setting-value">{@current_email}</span>
              <.icon name="hero-chevron-right" class="size-4" />
            </summary>
            <.form
              for={@email_form}
              id="email_form"
              phx-submit="update_email"
              phx-change="validate_email"
            >
              <div class="ts-field">
                <.input
                  field={@email_form[:email]}
                  type="email"
                  class="ts-input"
                  label={gettext("settings.email.address")}
                  autocomplete="username"
                  aria-describedby="email-change-hint"
                  required
                />
                <p id="email-change-hint" class="ts-p ts-muted">
                  {gettext("settings.email.description")}
                </p>
              </div>
              <button
                type="submit"
                class="ts-btn ts-btn--outline"
                phx-disable-with={gettext("settings.email.changing")}
              >
                {gettext("settings.email.change")}
              </button>
            </.form>
          </details>
          <details
            id="settings-password"
            class="ts-settings-detail"
            phx-mounted={JS.ignore_attributes("open")}
          >
            <summary class="ts-disclosure">
              <span>{gettext("common.password")}</span>
              <.icon name="hero-chevron-right" class="size-4" />
            </summary>
            <.form
              for={@password_form}
              id="password_form"
              action={~p"/users/update-password"}
              method="post"
              phx-change="validate_password"
              phx-submit="update_password"
              phx-trigger-action={@trigger_submit}
            >
              <input
                name={@password_form[:email].name}
                type="hidden"
                id="hidden_user_email"
                autocomplete="username"
                value={@current_email}
              />
              <div class="ts-field">
                <.input
                  field={@password_form[:password]}
                  type="password"
                  class="ts-input"
                  label={gettext("settings.password.new_label")}
                  aria-describedby="password-length-hint"
                  autocomplete="new-password"
                  required
                />
                <p class="ts-p ts-muted" id="password-length-hint">
                  {gettext("settings.password.length")}
                </p>
              </div>
              <div class="ts-field">
                <.input
                  field={@password_form[:password_confirmation]}
                  type="password"
                  class="ts-input"
                  label={gettext("settings.password.confirm_label")}
                  autocomplete="new-password"
                />
              </div>
              <button
                type="submit"
                class="ts-btn ts-btn--outline"
                phx-disable-with={gettext("common.saving")}
              >
                {gettext("settings.password.save")}
              </button>
            </.form>
          </details>
        </div>
      </main>
    </Layouts.app>
    """
  end

  @accent_hexes %{
    "indigo" => "#504ba3",
    "violet" => "#7c3aed",
    "sky" => "#0369a1",
    "emerald" => "#047857",
    "rose" => "#e11d48"
  }

  defp accent_swatches do
    Enum.map(Typster.Accounts.User.accent_colors(), &{&1, Map.fetch!(@accent_hexes, &1)})
  end

  defp accent_label("indigo"), do: gettext("settings.appearance.accent.indigo")
  defp accent_label("violet"), do: gettext("settings.appearance.accent.violet")
  defp accent_label("sky"), do: gettext("settings.appearance.accent.sky")
  defp accent_label("emerald"), do: gettext("settings.appearance.accent.emerald")
  defp accent_label("rose"), do: gettext("settings.appearance.accent.rose")

  @impl true
  def mount(%{"token" => token}, _session, socket) do
    socket =
      case Accounts.update_user_email(socket.assigns.current_scope.user, token) do
        {:ok, _user} ->
          put_flash(socket, :info, gettext("settings.flash.email_changed"))

        {:error, _} ->
          put_flash(socket, :error, gettext("settings.flash.email_change_invalid"))
      end

    {:ok, push_navigate(socket, to: ~p"/users/settings")}
  end

  def mount(_params, _session, socket) do
    user = socket.assigns.current_scope.user
    email_changeset = Accounts.change_user_email(user, %{}, validate_unique: false)
    password_changeset = Accounts.change_user_password(user, %{}, hash_password: false)

    socket =
      socket
      |> assign(:current_email, user.email)
      |> assign(:email_form, to_form(email_changeset))
      |> assign(:password_form, to_form(password_changeset))
      |> assign(:trigger_submit, false)

    {:ok, socket}
  end

  @impl true
  def handle_event("set_accent", %{"accent" => accent}, socket) do
    case Accounts.update_user_preferences(socket.assigns.current_scope.user, %{
           accent_color: accent
         }) do
      {:ok, user} ->
        scope = %{socket.assigns.current_scope | user: user}
        {:noreply, assign(socket, :current_scope, scope)}

      {:error, _changeset} ->
        {:noreply, put_flash(socket, :error, gettext("settings.appearance.accent_invalid"))}
    end
  end

  @impl true
  def handle_event("validate_email", params, socket) do
    %{"user" => user_params} = params

    email_form =
      socket.assigns.current_scope.user
      |> Accounts.change_user_email(user_params, validate_unique: false)
      |> Map.put(:action, :validate)
      |> to_form()

    {:noreply, assign(socket, email_form: email_form)}
  end

  def handle_event("update_email", params, socket) do
    %{"user" => user_params} = params
    user = socket.assigns.current_scope.user
    true = Accounts.sudo_mode?(user)

    case Accounts.change_user_email(user, user_params) do
      %{valid?: true} = changeset ->
        Accounts.deliver_user_update_email_instructions(
          Ecto.Changeset.apply_action!(changeset, :insert),
          user.email,
          &url(~p"/users/settings/confirm-email/#{&1}")
        )

        info = gettext("settings.flash.email_change_sent")
        {:noreply, socket |> put_flash(:info, info)}

      changeset ->
        {:noreply, assign(socket, :email_form, to_form(changeset, action: :insert))}
    end
  end

  def handle_event("validate_password", params, socket) do
    %{"user" => user_params} = params

    password_form =
      socket.assigns.current_scope.user
      |> Accounts.change_user_password(user_params, hash_password: false)
      |> Map.put(:action, :validate)
      |> to_form()

    {:noreply, assign(socket, password_form: password_form)}
  end

  def handle_event("update_password", params, socket) do
    %{"user" => user_params} = params
    user = socket.assigns.current_scope.user
    true = Accounts.sudo_mode?(user)

    case Accounts.change_user_password(user, user_params) do
      %{valid?: true} = changeset ->
        {:noreply, assign(socket, trigger_submit: true, password_form: to_form(changeset))}

      changeset ->
        {:noreply, assign(socket, password_form: to_form(changeset, action: :insert))}
    end
  end
end
