=== Fluent Connect - Connect ThriveCart with your WordPress and FluentCRM ===
Contributors: techjewel,wpmanageninja
Tags: ThriveCart, FluentCRM, connector
Requires at least: 5.0
Tested up to: 7.2
Requires PHP: 5.6
Stable tag: 0.4.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Connect ThriveCart shop with your WordPress and FluentCRM

== Description ==

= Connect ThriveCart with FluentCRM & WordPress =
The aim of this plugin is to connect ThriveCart with FluentCRM. ThriveCart is a super simple and powerful cart solution for internet marketers on the other hand FluentCRM is a powerful and most cost effective email markting solution right into your WordPress.
We are aiming to connect ThriveCart with your FluentCRM as well as WordPress.


= What can you do with this plugin?  =

* Add as FluentCRM contact when a specific product got sold on ThriveCart
* Add/Remove specific tags/lists on FluentCRM
* Create WordPress user (via FluentCRM) on ThriveCart purchase event.
* Remove / Add Tags when a refund or subscription cancel happens on ThriveCart
* Ability to add multiple ThriveCart account.

**How to use?**

* Install this plugin (download from releases)
* Configure ThriveCart with API Key and set webhook
* Create a `Data Connector Feed` and connect with FluentCRM
* That's it


== CONTRIBUTE ==
If you are a developer or ThriveCart user please feel free submit a feature idea or request a PR on Github.
<a href="https://github.com/WPManageNinja/fluent-connect">View the project on Github</a>


== Installation ==
This section describes how to install the plugin and get it working.

0. Just search for Fluent Connect in WordPress Plugins and click install and activate.

OR

1. Upload the plugin files to the `/wp-content/plugins/fluent-connect` directory, or install the plugin through the WordPress plugins screen directly.
2. Activate the plugin through the \'Plugins\' screen in WordPress
3. Use the `Fluent Connect` -> `Dashboard` screen to configure the plugin

== Frequently Asked Questions ==
= Do I need Fluent CRM and ThriveCart to use this plugin? =

Yes, You need both to make this plugin work.


== Screenshots ==
1. ThriveCart to FluentCRM Integration Feed
2. All Integrations
2. ThriveCart Integration Page
2. FluentConnect Dashboard


== Changelog ==

= 0.4.1 (Date: December 16, 2026) =
* Security hardening for the admin app and the webhook handler
* Improved: TLS certificate checks on ThriveCart API requests
* Fixed: Admin styles did not load in some builds
* Fixed: Refund and subscription cancel triggers did not match the ThriveCart account
* Fixed: Fatal error from a global function name conflict with other plugins
* Removed debug logging on user profile updates

= 0.4 (Date: May 15, 2025) =
* Compatibility with FluentCRM Latest Version
* Fixed: Webhook Request Issue
* Other minor fixes

= 0.3 (Date: Sep 23, 2023) =
* Compatibility with FluentCRM Latest Version

= 0.2 (Date: October 25, 2021) =
* Initial Beta Release

== Upgrade Notice ==
The latest version is compatible with the previous version, So nothing to worry.
