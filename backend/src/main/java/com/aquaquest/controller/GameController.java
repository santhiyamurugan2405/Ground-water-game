package com.aquaquest.controller;

import com.aquaquest.dto.LevelResponse;
import com.aquaquest.dto.ProgressRequest;
import com.aquaquest.dto.ProgressResponse;
import com.aquaquest.dto.ScoreRequest;
import com.aquaquest.service.GameService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/game")
public class GameController {

    private final GameService gameService;

    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    @GetMapping("/levels")
    public ResponseEntity<List<LevelResponse>> getLevels() {
        return ResponseEntity.ok(gameService.getLevels());
    }

    @GetMapping("/progress/{userId}")
    public ResponseEntity<ProgressResponse> getProgress(@PathVariable Long userId) {
        return ResponseEntity.ok(gameService.getProgress(userId));
    }

    @PostMapping("/progress")
    public ResponseEntity<ProgressResponse> saveProgress(@RequestBody ProgressRequest request) {
        return ResponseEntity.ok(gameService.saveProgress(request));
    }

    @PostMapping("/score")
    public ResponseEntity<Void> saveScore(@RequestBody ScoreRequest request) {
        gameService.saveScore(request);
        return ResponseEntity.ok().build();
    }
}
