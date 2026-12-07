package com.geover.parking.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.mailtrap.client.MailtrapClient;
import io.mailtrap.config.MailtrapConfig;
import io.mailtrap.factory.MailtrapClientFactory;
import io.mailtrap.model.request.emails.Address;
import io.mailtrap.model.request.emails.MailtrapMail;

import java.util.List;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class EmailService {

    private final MailtrapClient mailtrapClient;
    private final String fromAddress;

    public EmailService(
            @Value("${app.mailtrap.token}") String token,
            @Value("${app.mailtrap.sandbox:true}") boolean sandbox,
            @Value("${app.mailtrap.sandbox-id:0}") long sandboxId,
            @Value("${app.mail.from}") String fromAddress) {
        if (token == null || token.isBlank()) {
            this.mailtrapClient = null;
        } else {
            MailtrapConfig.Builder configBuilder = new MailtrapConfig.Builder()
                    .token(token);

            if (sandbox) {
                if (sandboxId <= 0) {
                    throw new IllegalStateException("MAILTRAP_SANDBOX_ID must be configured for Sandbox mode");
                }
                configBuilder.sandbox(true).sandboxId(sandboxId);
            }

            this.mailtrapClient = MailtrapClientFactory.createMailtrapClient(configBuilder.build());
        }
        this.fromAddress = fromAddress;
        log.info("Email service initialized: provider=Mailtrap, enabled={}, sandbox={}, from={}",
                mailtrapClient != null, sandbox, fromAddress);
    }

    public void sendEmail(String recipient, String subject, String body) {
        sendEmail(recipient, subject, body, null);
    }

    public void sendEmail(String recipient, String subject, String textBody, String htmlBody) {
        log.info("Email send requested: recipient={}, subject={}, bodyLength={}",
                recipient, subject, textBody == null ? 0 : textBody.length());
        if (mailtrapClient == null) {
            log.error("Email send skipped: Mailtrap client is not configured. Check MAILTRAP_TOKEN.");
            throw new IllegalStateException("MAILTRAP_TOKEN must be configured before sending email");
        }

        MailtrapMail message = MailtrapMail.builder()
                .from(new Address(fromAddress))
                .to(List.of(new Address(recipient)))
                .subject(subject)
                .text(textBody)
                .html(htmlBody)
                .build();

        try {
            mailtrapClient.send(message);
            log.info("Email sent successfully: recipient={}, subject={}", recipient, subject);
        } catch (RuntimeException exception) {
            log.error("Email send failed: recipient={}, subject={}", recipient, subject, exception);
            throw exception;
        }
    }
}
