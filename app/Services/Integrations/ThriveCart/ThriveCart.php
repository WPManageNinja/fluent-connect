<?php

namespace FluentConnect\App\Services\Integrations\ThriveCart;
use FluentConnect\App\Models\Integration;
use FluentConnect\App\Services\ConnectStores;
use FluentConnect\App\Services\Integrations\ThriveCart\Triggers\OrderRefundTrigger;
use FluentConnect\App\Services\Integrations\ThriveCart\Triggers\OrderSuccessTrigger;
use FluentConnect\App\Services\Integrations\ThriveCart\Triggers\SubscriptionCancelledTrigger;
use FluentConnect\Framework\Support\Arr;

class ThriveCart
{

    /*
     * Not Sure is duplicate - masiur
     */
    private $slug = 'thrivecart';

    public function init()
    {
        add_action('fluent_connector_handle_webhook_' . $this->slug, array($this, 'handleWebhookEvent'));

        ConnectStores::addTriggerProvider('thrivecart', [
            'title'                        => 'ThriveCart',
            'logo'                         => FLUENT_CONNECT_PLUGIN_URL . 'assets/images/thrivecart.png',
            'description'                  => 'Do actions based on ThriveCart events like order succes, order refunds etc',
            'require_integration_selector' => true,
            'enabled'                      => true
        ]);

        ConnectStores::addTrigger('thrivecart', 'fluent_connector_thrivecart_event_order_success', OrderSuccessTrigger::class);
        ConnectStores::addTrigger('thrivecart', 'fluent_connector_thrivecart_event_order_refund', OrderRefundTrigger::class);
        ConnectStores::addTrigger('thrivecart', 'fluent_connector_thrivecart_event_order_subscription_cancelled', SubscriptionCancelledTrigger::class);
    }

    /**
     * @param $apiKey string
     * @return array|mixed|\WP_Error
     */
    public function getAccountInfo($apiKey)
    {
        return (new Api($apiKey))->get('ping');
    }

    /**
     * @param $request \FluentConnect\Framework\Request\Request
     */
    public function handleWebhookEvent($request)
    {
        $hookId = absint($request->get('hook_id'));
        $integration = Integration::where('provider', $this->slug)->find($hookId);

        $sign = $request->get('sign');
        $expectedSign = $integration ? Arr::get($integration->settings, 'webhook_signature') : '';

        // Strict, constant-time compare. A loose != lets "0" match a stored
        // signature like "0e12345678". Same answer for unknown hook and bad sign.
        if (
            !$integration
            || !is_string($sign) || !is_string($expectedSign) || $expectedSign === ''
            || !hash_equals($expectedSign, $sign)
        ) {
            wp_send_json([
                'message' => 'Invalid webhook request'
            ], 403);
        }

        if ($request->method() === 'HEAD') {
            if ($integration->status == 'draft') {
                $integration->status = 'published';
            }

            $settings = $integration->settings;
            $settings['webhook_verified'] = true;
            $integration->settings = $settings;
            $integration->save();

            wp_send_json([
                'message'   => 'Webhook successfully verified',
                'timestamp' => time()
            ], 200);
        }

        $hookData = $request->getJson();

        if (!$hookData || !is_array($hookData) || empty($hookData['event'])) {
            return false;
        }

        $event = sanitize_text_field($hookData['event']);

        $event = str_replace('.', '_', $event);

        do_action('fluent_connector_thrivecart_event_' . $event, $hookData);
    }

}
