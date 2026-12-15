(function ($) {
  "use strict";

  // Spinner
  var spinner = function () {
    setTimeout(function () {
      if ($("#spinner").length > 0) {
        $("#spinner").removeClass("show");
      }
    }, 100);
  };
  spinner();

  // Initiate wow.js scroll animations
  if (typeof WOW === "function") {
    new WOW().init();
  }

  // Back to top button & scroll-spy active nav link
  var sectionIds = [
    "home",
    "about",
    "skills",
    "experience",
    "projects",
    "education",
    "contact",
  ];

  $(window).on("scroll", function () {
    var scrollTop = $(this).scrollTop();

    if (scrollTop > 300) {
      $(".back-to-top").css("display", "flex").fadeIn("fast");
    } else {
      $(".back-to-top").fadeOut("fast");
    }

    var currentId = "home";
    for (var i = 0; i < sectionIds.length; i++) {
      var $sec = $("#" + sectionIds[i]);
      if ($sec.length && scrollTop >= $sec.offset().top - 140) {
        currentId = sectionIds[i];
      }
    }

    $(".floating-nav .nav-link").removeClass("active");
    $('.floating-nav .nav-link[href="#' + currentId + '"]').addClass("active");
  });

  $(".back-to-top").on("click", function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Auto-collapse mobile navbar after clicking a link
  $(".floating-nav .nav-link").on("click", function () {
    var $navCollapse = $("#mainNavbar");
    if ($navCollapse.hasClass("show")) {
      var bsCollapse = bootstrap.Collapse.getInstance($navCollapse[0]);
      if (bsCollapse) {
        bsCollapse.hide();
      }
    }
  });

  // Project Filter Tabs
  $(document).ready(function () {
    $(".filter-btn").on("click", function () {
      var filter = $(this).data("filter");
      $(".filter-btn").removeClass("active");
      $(this).addClass("active");

      $(".project-card-col").each(function () {
        var category = $(this).data("category");
        if (filter === "all" || category === filter) {
          $(this).removeClass("is-hidden");
        } else {
          $(this).addClass("is-hidden");
        }
      });
    });

    // Project Iframe Viewer Modal Logic
    var $modal = $("#projectModal");
    var $iframe = $("#projectModalIframe");
    var $loader = $("#projectModalLoader");
    var $title = $("#projectModalTitle");
    var $externalLink = $("#projectExternalLink");

    $(".open-project-btn, .project-card").on("click", function (e) {
      var $card = $(this).closest(".project-card");
      if (
        $(e.target).closest("a").length &&
        !$(e.target).closest(".open-project-btn").length
      ) {
        return;
      }

      var projectUrl =
        $(this).attr("data-project-url") || $card.attr("data-project-url");
      var projectTitle =
        $(this).attr("data-project-title") || $card.attr("data-project-title");

      if (projectUrl) {
        e.preventDefault();
        e.stopPropagation();

        $title.html(projectTitle + ' <span class="badge">Live View</span>');
        $externalLink.attr("href", projectUrl);
        $loader.removeClass("hidden");
        $iframe.attr("src", projectUrl);
        $modal.addClass("show");

        $("body").css("overflow", "hidden");
      }
    });

    $iframe.on("load", function () {
      $loader.addClass("hidden");
    });

    function closeModal() {
      $modal.removeClass("show");
      $("body").css("overflow", "");
      setTimeout(function () {
        $iframe.attr("src", "about:blank");
      }, 350);
    }

    $("#projectModalCloseBtn").on("click", function (e) {
      e.preventDefault();
      closeModal();
    });

    $("#projectModalOverlay").on("click", closeModal);

    $(document).on("keydown", function (e) {
      if (e.key === "Escape" && $modal.hasClass("show")) {
        closeModal();
      }
    });
  });
})(jQuery);
