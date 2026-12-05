defmodule AslerWeb.Api.HealthController do
  use AslerWeb, :controller

  def show(conn, _params) do
    json(conn, %{status: "ok", app: "asler"})
  end
end
