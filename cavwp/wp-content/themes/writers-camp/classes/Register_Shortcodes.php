<?php

namespace writersCampT;

final class Register_Shortcodes
{
   public function __construct()
   {
      add_shortcode('video-gallery', [$this, 'sc_video_gallery']);
   }

   public function sc_video_gallery()
   {
      ob_start();

      get_component('video-gallery');

      return ob_get_clean();
   }
}
