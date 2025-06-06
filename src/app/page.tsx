"use client";
import React from "react";
import Link from "next/link";
import type { MenuProps } from "antd";
import { Card, Carousel, Image, Typography, Row, Col } from "antd";

const contentStyle: React.CSSProperties = {
	margin: 0,
	height: "160px",
	color: "#fff",
	lineHeight: "160px",
	textAlign: "center",
	background: "#364d79",
};

const { Title } = Typography;

const Home: React.FC = () => {
	const onChange = (currentSlide: number) => {
		console.log(currentSlide);
	};

	return (
        <div>
            <Carousel autoplay afterChange={onChange} effect="fade" autoplaySpeed={5000}>
                <div>
                    <Image
                        src="/assets/care_home_front_10x4.png"
                        alt="Front view of the care home"
                        width="100%"
                        preview={false}
                    />
                </div>
                <div>
                    <Image
                        src="/assets/dining_area1_10x4.png"
                        alt="Dining area of the care home"
                        width="100%"
                        preview={false}
                    />
                </div>
                <div>
                    <Image
                        src="/assets/living_room_10x4.png"
                        alt="The living room of the care home"
                        width="100%"
                        preview={false}
                    />
                </div>
                <div>
                    <Image
                        src="/assets/bedroom2_1_10x4.png"
                        alt="Bedroom #2 of the care home"
                        width="100%"
                        preview={false}
                    />
                </div>
            </Carousel>
            <Row gutter={[16, 16]} style={{ marginTop: "20px", padding: "0 20px" }}>
                <Col xl={12}>
                    <Card>
                        <Title level={2}>
                            At Long Creek Haven Care Home, we provide a warm and welcoming environment for our residents. Our dedicated staff is committed to ensuring the comfort and well-being of each individual. We offer personalized care plans tailored to meet the unique needs of our residents, ensuring they receive the highest quality of care.
                            Our home is designed to be a safe and comfortable space, with spacious living areas, cozy bedrooms, and a beautiful garden for relaxation. We encourage social interaction and provide various activities to keep our residents engaged and active.
                            We invite you to explore our services and learn more about how we can support you or your loved ones. For more information, please visit our <Link href="/services">Services</Link> page.
                        </Title>
                    </Card>
                </Col>
                <Col xl={12}>
                    <Card>
                        <Title level={2}>
                            If you have any questions or would like to schedule a visit, please feel free to reach out to us. You can contact us via email at <a href="mailto:test@test.com"/>
                            We look forward to hearing from you and assisting you in any way we can.
                        </Title>
                    </Card>
                </Col>
            </Row>
        </div>
	);
};

export default Home;
