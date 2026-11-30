package com.khalid.socialconnect2.web;

import org.springframework.ui.Model;
import com.khalid.socialconnect2.entities.User;
import jakarta.servlet.http.HttpSession;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class HomeController {

    @GetMapping("/accueil")
    public String home(HttpSession session, Model model) {
        User user = (User) session.getAttribute("user");
        if (user == null) return "redirect:/";
        model.addAttribute("user", user);
        model.addAttribute("activePage", "accueil");
        return "accueil";
    }

    @GetMapping("/home2")
    public String home2(HttpSession session, Model model) {
        User user = (User) session.getAttribute("user");
        if (user == null) return "redirect:/";
        model.addAttribute("user", user);
        return "home";
    }
}
