# WordPress Plugin Security Context

## Mandatory Rules

Whenever this file is referenced, the AI agent MUST follow these rules for all WordPress plugin development tasks.

1. **WordPress Standards:** Always follow official WordPress Coding Standards (WPCS). Prefer native WordPress APIs and functions.

2. **Nonce Verification:** Use and verify nonces for forms, AJAX requests, and state-changing actions.

3. **Authorization:** Check user permissions using `current_user_can()`. Never rely on nonces alone.

4. **Input Validation:** Validate all incoming data. Reject invalid or unexpected values.

5. **Input Sanitization:** Sanitize data using appropriate WordPress functions before processing or storing it.

6. **Output Escaping:** Escape all dynamic output using appropriate functions such as `esc_html()`, `esc_attr()`, and `esc_url()`.

7. **Database Security:** Use `$wpdb->prepare()` for dynamic SQL queries. Prevent SQL injection.

8. **AJAX Security:** Verify nonces, check capabilities, validate inputs, and return secure JSON responses.

9. **REST API Security:** Define proper `permission_callback`, authentication, and parameter validation.

10. **File Upload Security:** Validate file types, MIME types, extensions, permissions, and file sizes.

11. **Secrets Protection:** Never expose API keys, passwords, tokens, or sensitive information.

12. **Error Handling:** Never expose sensitive system information or internal errors to users.

13. **Remove comments** Don't add comment. The code should be lightweight and cleen.

14. **WordPress Standard** Always follow wordpress standard code use minimal code.

## Final Requirements

- Never write insecure or deprecated code when a secure WordPress-standard alternative exists.
- Never skip security checks for convenience.
- Fix existing security vulnerabilities when modifying code.
- Review security before completing every task.
- Apply security measures wherever relevant.

**Security is mandatory, not optional.**