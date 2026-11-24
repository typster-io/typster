defmodule TypsterWeb.UserLive.Login do
  use TypsterWeb, :live_view

  alias Typster.Accounts

  @impl true
  def render(assigns) do
    ~H"""
    <Layouts.auth flash={@flash} current_scope={@current_scope}>
      <h1>{gettext("login.title_prefix")} <em>Typster</em></h1>
      <p class="auth-subtitle">
        <%= if @current_scope do %>
          {gettext("login.reauth")}
        <% else %>
          {gettext("login.no_account")}
          <.link navigate={~p"/users/register"}>{gettext("auth.sign_up")}</.link>
        <% end %>
      </p>

      <.form
        for={@form}
        id="login-form"
        action={~p"/users/log-in"}
        phx-submit={if !@password?, do: "submit_magic"}
      >
        <.input
          readonly={!!@current_scope}
          field={@form[:email]}
          id="login-email"
          type="email"
          label={gettext("common.email")}
          autocomplete="username"
          required
          class="auth-input"
          error_class="auth-input auth-input--error"
          phx-mounted={JS.focus()}
        />
        <.input
          :if={@password?}
          field={@form[:password]}
          id="login-password"
          type="password"
          label={gettext("common.password")}
          autocomplete="current-password"
          required
          class="auth-input"
        />
        <.input
          :if={@password?}
          field={@form[:remember_me]}
          type="checkbox"
          label={gettext("login.stay_signed_in")}
        />
        <button id="login-submit" type="submit" class="mk-btn mk-btn-primary">
          {if @password?, do: gettext("auth.log_in"), else: gettext("login.email_link")}
        </button>
      </.form>
      <.link
        class="auth-method"
        id="login-method"
        patch={
          if @password?, do: ~p"/users/log-in?method=email", else: ~p"/users/log-in?method=password"
        }
      >
        {if @password?, do: gettext("login.use_email"), else: gettext("login.use_password")}
      </.link>
      <p :if={local_mail_adapter?()} class="auth-note">
        <.link href="/dev/mailbox">{gettext("login.local_mail.open")}</.link>
      </p>
    </Layouts.auth>
    """
  end

  @impl true
  def mount(_params, _session, socket) do
    email =
      Phoenix.Flash.get(socket.assigns.flash, :email) ||
        get_in(socket.assigns, [:current_scope, Access.key(:user), Access.key(:email)])

    form = to_form(%{"email" => email}, as: "user")

    {:ok, assign(socket, form: form)}
  end

  @impl true
  def handle_params(params, _uri, socket) do
    method =
      params["method"] || if(Phoenix.Flash.get(socket.assigns.flash, :email), do: "password")

    {:noreply, assign(socket, :password?, method == "password")}
  end

  @impl true
  def handle_event("submit_magic", %{"user" => %{"email" => email}}, socket) do
    if user = Accounts.get_user_by_email(email) do
      Accounts.deliver_login_instructions(
        user,
        &url(~p"/users/log-in/#{&1}")
      )
    end

    info =
      gettext("login.flash.instructions_sent")

    {:noreply,
     socket
     |> put_flash(:info, info)
     |> push_navigate(to: ~p"/users/log-in")}
  end

  defp local_mail_adapter? do
    Application.get_env(:typster, Typster.Mailer)[:adapter] == Swoosh.Adapters.Local
  end
end
