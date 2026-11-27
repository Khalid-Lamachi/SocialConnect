package com.khalid.socialconnect2.web;

import com.khalid.socialconnect2.entities.User;
import com.khalid.socialconnect2.service.UserService;
import jakarta.servlet.http.HttpSession;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
@AllArgsConstructor
public class LoginController {
    private UserService userService;

    @GetMapping("/")
    public String firstPage() {
        return "authentification";
    }

    @PostMapping("/login")
    public String login(@RequestParam("email") String email, @RequestParam("password") String password, HttpSession session) {
        User user = userService.authenticate(email, password);
        if (user == null) return "redirect:/";
        session.setAttribute("user", user);
        return "redirect:/home";
    }

    @PostMapping("/signup")
    public String signup(@RequestParam("firstname") String firstname, @RequestParam("lastname") String lastname,
                         @RequestParam("email") String email, @RequestParam("password") String password, HttpSession session) {
        User user = new User(firstname, lastname, email, null, password);
        User saved = userService.SignUp(user);
        if (saved == null)
            return "redirect:/?error=email";
        session.setAttribute("user", saved);
        return "redirect:/home";
    }

    @GetMapping("/loginplus")
    public String loginplus() {
        return "authentification";
    }

    @GetMapping("/logout")
    public String logout(HttpSession session) {
        session.invalidate();
        return "redirect:/";
    }

}
