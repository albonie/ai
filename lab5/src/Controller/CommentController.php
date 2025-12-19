<?php

namespace App\Controller;

use App\Exception\NotFoundException;
use App\Model\Comment;
use App\Service\Router;
use App\Service\Templating;

class CommentController
{
    public function indexAction(Templating $templating, Router $router): ?string
    {
        $comments = Comment::findAll();
        $html = $templating->render('comments/index.html.php', [
            'comments' => $comments,
            'router' => $router,
        ]);
        return $html;
    }

    public function createAction(?array $requestPost, Templating $templating, Router $router): ?string
    {
        if ($requestPost) {
            $comment = Comment::fromArray($requestPost);
            // @todo missing validation
            $comment->save();

            $path = $router->generatePath('comment-index');
            $router->redirect($path);
            return null;
        } else {
            $comment = new Comment();
        }

        $html = $templating->render('comments/create.html.php', [
            'Comment' => $comment,
            'router' => $router,
        ]);
        return $html;
    }

    public function editAction(int $postId, ?array $requestPost, Templating $templating, Router $router): ?string
    {
        $comment = Comment::find($postId);
        if (! $comment) {
            throw new NotFoundException("Missing Comment with id $postId");
        }

        if ($requestPost) {
            $comment->fill($requestPost);
            // @todo missing validation
            $comment->save();

            $path = $router->generatePath('comment-index');
            $router->redirect($path);
            return null;
        }

        $html = $templating->render('comments/edit.html.php', [
            'Comment' => $comment,
            'router' => $router,
        ]);
        return $html;
    }

    public function showAction(int $postId, Templating $templating, Router $router): ?string
    {
        $comment = Comment::find($postId);
        if (! $comment) {
            throw new NotFoundException("Missing Comment with id $postId");
        }

        $html = $templating->render('comments/show.html.php', [
            'Comment' => $comment,
            'router' => $router,
        ]);
        return $html;
    }

    public function deleteAction(int $postId, Router $router): ?string
    {
        $comment = Comment::find($postId);
        if (! $comment) {
            throw new NotFoundException("Missing Comment with id $postId");
        }

        $comment->delete();
        $path = $router->generatePath('comment-index');
        $router->redirect($path);
        return null;
    }
}