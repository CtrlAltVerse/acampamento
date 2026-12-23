<?php

namespace writersCampT;

use cavX\Spreadsheet;
use WP_REST_Server;

class Register_Endpoints
{
   public function __construct()
   {
      add_action('rest_api_init', [$this, 'create_endpoints']);

      add_filter('rest_post_dispatch', [$this, 'parse_error'], 10, 3);
   }

   public function create_endpoints(): void
   {
      register_rest_route('camp/v1', '/videos', [
         'methods'             => WP_REST_Server::READABLE,
         'callback'            => [$this, 'get_videos_content'],
         'permission_callback' => '__return_true',
      ]);
   }

   public function get_videos_content()
   {
      $spreadsheets_id = get_field('spreadsheets_id', 'option');
      $sheet_name      = get_field('sheet_name', 'option');

      if (empty($spreadsheets_id) || empty($sheet_name)) {
         return [];
      }

      $spreadsheet = new Spreadsheet();
      $items       = $spreadsheet->get_sheet($spreadsheets_id, $sheet_name);

      if (is_wp_error($items)) {
         return $items;
      }

      if (empty($items)) {
         return [];
      }

      $items_filtered = [];

      foreach ($items as $video) {
         if ('FALSE' === $video['IsActive']) {
            continue;
         }

         $video['Tags']               = explode(', ', $video['Tags']);
         $video['VideoPlaylistOrder'] = (int) $video['VideoPlaylistOrder'];

         unset($video['IsActive']);
         $items_filtered[] = $video;
      }

      usort($items_filtered, fn($a, $b) => strcmp($b['VideoDate'], $a['VideoDate']));

      return $items_filtered;
   }

   public function parse_error($response, $_server, $request)
   {
      if (!str_starts_with($request->get_route(), 'camp/v1')) {
         return $response;
      }

      if (!$response->is_error()) {
         return $response;
      }

      $data = $response->get_data();

      return new WP_REST_Response([
         [
            'action'  => 'toast',
            'content' => $data['message'],
         ],
      ], 400);
   }
}
