defmodule Asler.Mailer do
  @moduledoc "Swoosh mailer used for outbound email delivery"
  use Swoosh.Mailer, otp_app: :asler
end
