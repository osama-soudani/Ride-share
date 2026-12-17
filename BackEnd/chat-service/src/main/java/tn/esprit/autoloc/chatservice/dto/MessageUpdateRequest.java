package tn.esprit.autoloc.chatservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Payload for editing an existing message. */
public class MessageUpdateRequest {

    @NotNull(message = "requesterId is required")
    private Long requesterId;

    @NotBlank(message = "content cannot be empty")
    @Size(max = 2000, message = "content cannot exceed 2000 characters")
    private String content;

    public MessageUpdateRequest() {}

    public Long getRequesterId() { return requesterId; }
    public void setRequesterId(Long requesterId) { this.requesterId = requesterId; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}
