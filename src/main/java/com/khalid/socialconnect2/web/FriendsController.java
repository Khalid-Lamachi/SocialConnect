package com.khalid.socialconnect2.web;

import com.khalid.socialconnect2.entities.User;
import jakarta.servlet.http.HttpSession;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
@AllArgsConstructor
public class FriendsController {
    @GetMapping("/friends")
    public String home(HttpSession session, Model model) {
        User user = (User) session.getAttribute("user");
        if (user == null) return "redirect:/";
        model.addAttribute("user", user);
        model.addAttribute("activePage", "friends");
        return "friends";
    }
}
